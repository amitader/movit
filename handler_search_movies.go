package main

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"strings"
	"sync"

	"github.com/gorilla/mux"
	"golang.org/x/sync/errgroup"
)

type Movie struct {
	ID          int     `json:"id"`
	Title       string  `json:"title"`
	Overview    string  `json:"overview"`
	ReleaseDate string  `json:"release_date"`
	PosterPath  string  `json:"poster_path"`
	Genres      string  `json:"genres"`
	Score       float64 `json:"score"`
}

func (cfg *apiConfig) handlerGetMovieByQuery(w http.ResponseWriter, r *http.Request) {
	type parameters struct {
		Query string `json:"query"`
		Page  int    `json:"page"`
	}
	type Response struct {
		Page         int     `json:"page"`
		Movies       []Movie `json:"movies"`
		TotalPages   int     `json:"total_pages"`
		TotalResults int     `json:"total_results"`
	}

	decoder := json.NewDecoder(r.Body)
	params := parameters{}
	err := decoder.Decode(&params)
	if err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid request payload", err)
		return
	}
	if params.Page < 1 {
		params.Page = 1
	}

	if strings.TrimSpace(params.Query) == "" {
		respondWithError(w, http.StatusBadRequest, "Query parameter is required", nil)
		return
	}

	response, err := cfg.tmdbapiClient.Getmovies(r.Context(), params.Query, params.Page)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Failed to fetch movies", err)
		return
	}

	var (
		mu     sync.Mutex
		movies []Movie
	)
	g, ctx := errgroup.WithContext(r.Context())

	for _, m := range response.Results {
		movie := m
		g.Go(func() error {
			full, err := cfg.tmdbapiClient.GetMovie(ctx, int64(movie.ID))
			if err != nil {
				log.Printf("Failed to get details for movie ID %d: %v", movie.ID, err)
			}

			mu.Lock()
			movies = append(movies, Movie{
				ID:          movie.ID,
				Title:       movie.Title,
				Overview:    movie.Overview,
				ReleaseDate: movie.ReleaseDate,
				PosterPath:  movie.PosterPath,
				Genres:      GenresListToString(full.Genres),
				Score:       full.VoteAverage,
			})
			mu.Unlock()
			return nil
		})
	}
	if err := g.Wait(); err != nil {
		respondWithError(w, http.StatusInternalServerError, "Failed to fetch movies", err)
		return
	}

	respondWithJSON(w, http.StatusOK, Response{
		Page:         response.Page,
		Movies:       movies,
		TotalPages:   response.TotalPages,
		TotalResults: response.TotalResults,
	})

}

func (cfg *apiConfig) handlerGetMovieByID(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr := vars["movieID"]
	movieID, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid movie ID", err)
		return
	}

	movie, err := cfg.tmdbapiClient.GetMovie(r.Context(), movieID)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Failed to fetch movie", err)
		return
	}

	respondWithJSON(w, http.StatusOK, movie)
}
