package main

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/amitader/movit/internal/database"
	"github.com/google/uuid"
	"github.com/gorilla/mux"
	"github.com/lib/pq"
)

type List struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	UserID    uuid.UUID `json:"user_id"`
}

func (cfg *apiConfig) HandlerListCreation(w http.ResponseWriter, r *http.Request) {
	type parameters struct {
		Name string `json:"name"`
	}

	userID := UserIDFromContext(r)
	if userID == uuid.Nil {
		respondWithError(w, http.StatusUnauthorized, "No user in context", nil)
		return
	}

	decoder := json.NewDecoder(r.Body)
	params := parameters{}
	err := decoder.Decode(&params)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't decode parameters", err)
		return
	}
	if strings.ToLower(params.Name) == "seen" || strings.ToLower(params.Name) == "watchlist" {
		respondWithError(w, http.StatusConflict, "Default list already exist", errors.New("default list already exist"))
		return
	}

	list, err := cfg.db.CreateList(r.Context(), database.CreateListParams{
		Name:   params.Name,
		UserID: userID,
	})
	if err != nil {
		pqErr := err.(*pq.Error)
		if string(pqErr.Code) == "23505" {
			respondWithError(w, http.StatusConflict, "List already exists", err)
			return
		}
		respondWithError(w, http.StatusInternalServerError, "Couldn't create list", err)
		return
	}

	respondWithJSON(w, http.StatusCreated, List{
		ID:        list.ID,
		Name:      list.Name,
		CreatedAt: list.CreatedAt,
		UpdatedAt: list.UpdatedAt,
		UserID:    list.UserID,
	})

}

func (cfg *apiConfig) HandlerListDeletion(w http.ResponseWriter, r *http.Request) {

	userID := UserIDFromContext(r)
	if userID == uuid.Nil {
		respondWithError(w, http.StatusUnauthorized, "No user in context", nil)
		return
	}

	vars := mux.Vars(r)
	stringID := vars["listID"]
	listID, err := uuid.Parse(stringID)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Could not parse list ID", err)
		return
	}

	list, err := cfg.db.GetList(r.Context(), listID)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Could not find list", err)
		return
	}

	if list.UserID != userID {
		respondWithError(w, http.StatusForbidden, "List does not belong to user", errors.New("unauthorized deletion attempt"))
		return
	}

	err = cfg.db.RemoveList(r.Context(), database.RemoveListParams{
		ID:     listID,
		UserID: userID,
	})

	if err != nil {
		respondWithError(w, http.StatusForbidden, "Could not delete list", err)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (cfg *apiConfig) HandlerChangeListName(w http.ResponseWriter, r *http.Request) {
	type parameters struct {
		Name string `json:"name"`
	}

	decoder := json.NewDecoder(r.Body)
	params := parameters{}
	err := decoder.Decode(&params)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't decode parameters", err)
		return
	}

	if strings.TrimSpace(params.Name) == "" {
		respondWithError(w, http.StatusBadRequest, "Name cannot be empty", err)
		return
	}

	userID := UserIDFromContext(r)
	if userID == uuid.Nil {
		respondWithError(w, http.StatusUnauthorized, "No user in context", nil)
		return
	}

	vars := mux.Vars(r)
	stringID := vars["listID"]
	listID, err := uuid.Parse(stringID)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Could not parse list ID", err)
		return
	}
	_, err = cfg.db.ListNameExists(r.Context(), database.ListNameExistsParams{
		UserID: userID,
		Name:   params.Name,
		ID:     listID,
	})
	if err == nil {
		respondWithError(w, http.StatusConflict, "List name already in use", nil)
		return
	} else if !errors.Is(err, sql.ErrNoRows) {
		respondWithError(w, http.StatusInternalServerError, "Failed to check name", err)
		return
	}

	_, err = cfg.db.ChangeListName(r.Context(), database.ChangeListNameParams{
		Name:   params.Name,
		ID:     listID,
		UserID: userID,
	})
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Failed to change list name", err)
		return
	}
	w.WriteHeader(http.StatusOK)
}
