package main

import (
	"encoding/json"
	"net/http"

	"github.com/amitader/movit/internal/auth"
	"github.com/amitader/movit/internal/database"
)

func (cfg *apiConfig) handlerUserCreation(w http.ResponseWriter, r *http.Request) {
	type parameters struct {
		Password string `json:"password"`
		Email    string `json:"email"`
	}
	type response struct {
		User
	}
	decoder := json.NewDecoder(r.Body)
	params := parameters{}
	err := decoder.Decode(&params)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't decode parameters", err)
		return
	}
	hashedPass, err := auth.HashPassword(params.Password)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't hash the password", err)
		return
	}
	user, err := cfg.db.CreateUser(r.Context(), database.CreateUserParams{
		Email:          params.Email,
		HashedPassword: hashedPass,
	})
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't create user", err)
		return
	}

	seenList, err := cfg.db.CreateList(r.Context(), database.CreateListParams{
		Name:   "Seen",
		UserID: user.ID,
	})
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't create list", err)
		return
	}
	_, err = cfg.db.ChangeListDefaultStatus(r.Context(), seenList.ID)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't change list status", err)
		return
	}

	watchList, err := cfg.db.CreateList(r.Context(), database.CreateListParams{
		Name:   "WatchList",
		UserID: user.ID,
	})
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't create list", err)
		return
	}
	_, err = cfg.db.ChangeListDefaultStatus(r.Context(), watchList.ID)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't change list status", err)
		return
	}

	respondWithJSON(w, http.StatusCreated, response{
		User: User{
			ID:        user.ID,
			CreatedAt: user.CreatedAt,
			UpdatedAt: user.UpdatedAt,
			Email:     user.Email,
		},
	})
}

func (cfg *apiConfig) changeUserDetails(w http.ResponseWriter, r *http.Request) {
	type parameters struct {
		Password string `json:"password"`
		Email    string `json:"email"`
	}
	decoder := json.NewDecoder(r.Body)
	params := parameters{}
	err := decoder.Decode(&params)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Couldn't decode parameters", err)
		return
	}
	accessToken, err := auth.GetBearerToken(r.Header)
	if err != nil {
		respondWithError(w, http.StatusUnauthorized, "Couldn't find token", err)
		return
	}
	user_id, err := auth.ValidateJWT(accessToken, cfg.jwtSecret)
	if err != nil {
		respondWithError(w, http.StatusUnauthorized, "Invaild token", err)
		return
	}
	hashedPass, err := auth.HashPassword(params.Password)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Invalid password format", err)
		return
	}
	user, err := cfg.db.ChangeAuthDetails(r.Context(), database.ChangeAuthDetailsParams{
		Email:          params.Email,
		HashedPassword: hashedPass,
		ID:             user_id,
	})
	if err != nil {
		respondWithError(w, http.StatusUnauthorized, "couldnt change th user's details", err)
		return
	}
	respondWithJSON(w, http.StatusOK, User{
		ID:        user.ID,
		CreatedAt: user.CreatedAt,
		UpdatedAt: user.UpdatedAt,
		Email:     params.Email,
	})
}
