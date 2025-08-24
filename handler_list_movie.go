package main

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"time"

	"github.com/amitader/movit/internal/database"
	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

func (cfg *apiConfig) HandlerAddMovieToList(w http.ResponseWriter, r *http.Request) {
	type parameters struct {
		MovieID int64 `json:"movie_id"`
	}

	decoder := json.NewDecoder(r.Body)
	params := parameters{}
	err := decoder.Decode(&params)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't decode parameters", err)
		return
	}

	vars := mux.Vars(r)
	stringID := vars["listID"]
	listID, err := uuid.Parse(stringID)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Could not parse list ID", err)
		return
	}

	userID := UserIDFromContext(r)
	if userID == uuid.Nil {
		respondWithError(w, http.StatusUnauthorized, "No user in context", nil)
		return
	}

	list, err := cfg.db.GetList(r.Context(), listID)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "List id not found", err)
		return
	}

	if list.UserID != userID {
		respondWithError(w, http.StatusForbidden, "List does not belong to user", err)
		return
	}

	movie, err := cfg.db.GetMovie(r.Context(), params.MovieID)

	if errors.Is(err, sql.ErrNoRows) {
		newMovie, err := cfg.tmdbapiClient.GetMovie(r.Context(), params.MovieID)
		if err != nil {
			respondWithError(w, http.StatusNotFound, "Movie not found", err)
			return
		}
		newMovieTime, _ := time.Parse("2006-01-02", newMovie.ReleaseDate)
		movie, err = cfg.db.AddMovie(r.Context(), database.AddMovieParams{
			ID:          int64(newMovie.ID),
			Title:       newMovie.Title,
			ReleaseDate: newMovieTime,
			PosterPath:  newMovie.PosterPath,
			Genres:      GenresListToString(newMovie.Genres),
			Score:       float32(newMovie.VoteAverage),
		})
		if err != nil {
			respondWithError(w, http.StatusInternalServerError, "Couldnt add movie to the sql table", err)
			return
		}
	}

	listMovie, err := cfg.db.AddMovieList(r.Context(), database.AddMovieListParams{
		ListID:  listID,
		MovieID: movie.ID,
	})
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldnt add the movie to the list", err)
		return
	}
	respondWithJSON(w, http.StatusOK, listMovie)

}

func (cfg *apiConfig) HandlerRemoveMovieFromList(w http.ResponseWriter, r *http.Request) {

	vars := mux.Vars(r)
	stringID := vars["listID"]
	listID, err := uuid.Parse(stringID)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Could not parse list ID", err)
		return
	}

	vars = mux.Vars(r)
	stringID = vars["movieID"]
	movieID, err := strconv.ParseInt(stringID, 10, 64)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Could not parse movie ID", err)
		return
	}

	userID := UserIDFromContext(r)
	if userID == uuid.Nil {
		respondWithError(w, http.StatusUnauthorized, "No user in context", nil)
		return
	}

	list, err := cfg.db.GetList(r.Context(), listID)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "List id not found", err)
		return
	}

	if list.UserID != userID {
		respondWithError(w, http.StatusForbidden, "List does not belong to user", err)
		return
	}

	err = cfg.db.DeleteMovieFromList(r.Context(), database.DeleteMovieFromListParams{
		ListID:  listID,
		MovieID: movieID,
		UserID:  userID,
	})
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Could not delete movie from list", err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
