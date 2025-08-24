package main

import (
	"context"
	"net/http"

	"github.com/amitader/movit/internal/auth"
	"github.com/google/uuid"
)

type contextKey string

const userContextKey = contextKey("user")

func validateJWT(jwtSecret string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			accessToken, err := auth.GetBearerToken(r.Header)
			if err != nil {
				respondWithError(w, http.StatusUnauthorized, "Couldn't find token", err)
				return
			}
			userID, err := auth.ValidateJWT(accessToken, jwtSecret)
			if err != nil {
				respondWithError(w, http.StatusUnauthorized, "Invaild token", err)
				return
			}

			ctx := context.WithValue(r.Context(), userContextKey, userID)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}

}

func UserIDFromContext(r *http.Request) uuid.UUID {
	if userID, ok := r.Context().Value(userContextKey).(uuid.UUID); ok {
		return userID
	}
	return uuid.Nil
}
