package main

import (
	"errors"
	"net/http"
)

func (cfg *apiConfig) handlerReset(w http.ResponseWriter, r *http.Request) {
	if cfg.platform != "dev" {
		respondWithError(w, http.StatusBadRequest, "Forbidden", errors.New("Forbidden"))

	}
	err := cfg.db.DeleteAllUsers(r.Context())
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Could not delete all users", err)
	}
	respondWithJSON(w, http.StatusNoContent, "Database reset successfully!")
}
