package tmdbapi

import (
	"net/http"
	"time"
)

type Client struct {
	httpClient http.Client
	apiToken   string
}

func NewClient(apiToken string, timeout time.Duration) Client {
	return Client{
		httpClient: http.Client{
			Timeout: timeout,
		},
		apiToken: apiToken,
	}
}
