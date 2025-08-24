package main

import (
	"database/sql"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/amitader/movit/internal/database"
	"github.com/amitader/movit/internal/tmdbapi"
	"github.com/gorilla/mux"
	"github.com/joho/godotenv"
	_ "github.com/lib/pq"
)

type apiConfig struct {
	platform      string
	tmdbapiClient tmdbapi.Client
	db            *database.Queries
	jwtSecret     string
}

func main() {
	const port = "8080"

	godotenv.Load()
	dbURL := os.Getenv("DB_URL")
	if dbURL == "" {
		log.Fatal("DB_URL must be set")
	}
	db, err := sql.Open("postgres", dbURL)
	if err != nil {
		log.Fatalf("Error opening database: %s", err)
	}
	dbQueries := database.New(db)

	SECRET := os.Getenv("SECRET")

	TMDBAPI := os.Getenv("TMDB_API")
	client := tmdbapi.NewClient(TMDBAPI, 30*time.Second)

	platform := os.Getenv("PLATFORM")
	apiCfg := apiConfig{
		platform:      platform,
		tmdbapiClient: client,
		db:            dbQueries,
		jwtSecret:     SECRET,
	}

	r := mux.NewRouter()

	r.Handle("/api/login", http.HandlerFunc(apiCfg.handlerUserLogin)).Methods("POST")
	r.Handle("/api/users", http.HandlerFunc(apiCfg.handlerUserCreation)).Methods("POST")
	r.Handle("/api/users", validateJWT(apiCfg.jwtSecret)(http.HandlerFunc(apiCfg.changeUserDetails))).Methods("PUT")
	r.Handle("/api/refresh", http.HandlerFunc(apiCfg.HandlerRefresh)).Methods("POST")
	r.Handle("/api/searchQueries", validateJWT(apiCfg.jwtSecret)(http.HandlerFunc(apiCfg.handlerGetMovieByQuery))).Methods("POST")
	r.Handle("/api/lists/{listID}", validateJWT(apiCfg.jwtSecret)(http.HandlerFunc(apiCfg.HandlerListDeletion))).Methods("DELETE")
	r.Handle("/api/lists/{listID}", validateJWT(apiCfg.jwtSecret)(http.HandlerFunc(apiCfg.HandlerGetListsMovies))).Methods("GET")
	r.Handle("/api/lists/{listID}", validateJWT(apiCfg.jwtSecret)(http.HandlerFunc(apiCfg.HandlerChangeListName))).Methods("PUT")
	r.Handle("/api/lists", validateJWT(apiCfg.jwtSecret)(http.HandlerFunc(apiCfg.HandlerListCreation))).Methods("POST")
	r.Handle("/api/lists", validateJWT(apiCfg.jwtSecret)(http.HandlerFunc(apiCfg.HandlerGetUserLists))).Methods("GET")
	r.Handle("/api/lists/{listID}/movies", validateJWT(apiCfg.jwtSecret)(http.HandlerFunc(apiCfg.HandlerAddMovieToList))).Methods("POST")
	r.Handle("/api/lists/{listID}/movies/{movieID}", validateJWT(apiCfg.jwtSecret)(http.HandlerFunc(apiCfg.HandlerRemoveMovieFromList))).Methods("DELETE")
	r.Handle("/api/admin/reset", http.HandlerFunc(apiCfg.handlerReset)).Methods("POST")
	r.Handle("/api/movies/{movieID}", http.HandlerFunc(apiCfg.handlerGetMovieByID)).Methods("GET")

	staticFileServer := http.FileServer(http.Dir("./static"))
	r.PathPrefix("/static/").Handler(http.StripPrefix("/static/", staticFileServer))
	r.PathPrefix("/pages/").Handler(http.StripPrefix("/pages/", http.FileServer(http.Dir("./static/pages"))))

	r.PathPrefix("/").HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.ServeFile(w, r, "./static/index.html")
	})

	srv := &http.Server{
		Addr:    ":" + port,
		Handler: r,
	}

	log.Printf("Server starting on port %s", port)
	log.Fatal(srv.ListenAndServe())

}
