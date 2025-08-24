package main

import (
	"net/http"

	"github.com/amitader/movit/internal/database"
	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

func (cfg *apiConfig) HandlerGetUserLists(w http.ResponseWriter, r *http.Request) {
	userID := UserIDFromContext(r)
	if userID == uuid.Nil {
		respondWithError(w, http.StatusUnauthorized, "No user in context", nil)
		return
	}
	lists, err := cfg.db.GetUserLists(r.Context(), userID)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Could not find user's list", err)
		return
	}
	respondWithJSON(w, http.StatusOK, lists)

}

func (cfg *apiConfig) HandlerGetListsMovies(w http.ResponseWriter, r *http.Request) {
	type response struct {
		ListName string           `json:"list_name"`
		Movies   []database.Movie `json:"movies"`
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

	movies, err := cfg.db.GetMovieOfUserList(r.Context(), database.GetMovieOfUserListParams{
		UserID: userID,
		ListID: listID,
	})
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Could not find list's movies", err)
		return
	}

	respondWithJSON(w, http.StatusOK, response{
		ListName: list.Name,
		Movies:   movies,
	})

}
