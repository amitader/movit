package tmdbapi

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/url"
	"strconv"
)

func (c *Client) GetMovie(ctx context.Context, movieID int64) (FullMovieDetails, error) {
	fullURL := baseURL + "/movie/" + strconv.FormatInt(movieID, 10)
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, fullURL, nil)
	if err != nil {
		return FullMovieDetails{}, err
	}
	req.Header.Add("accept", "application/json")
	req.Header.Add("Authorization", "Bearer "+c.apiToken)
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return FullMovieDetails{}, err
	}
	defer resp.Body.Close()

	dat, err := io.ReadAll(resp.Body)
	if err != nil {
		return FullMovieDetails{}, err
	}

	var movie FullMovieDetails
	err = json.Unmarshal(dat, &movie)
	if err != nil {
		return FullMovieDetails{}, err
	}
	return movie, nil
}

func (c *Client) Getmovies(ctx context.Context, query string, page int) (MoviesResponse, error) {

	params := url.Values{}
	params.Add("query", query)
	params.Add("include_adult", "false")
	params.Add("page", strconv.Itoa(page))

	fullURL := baseURL + "/search/movie" + "?" + params.Encode()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, fullURL, nil)
	if err != nil {
		return MoviesResponse{}, err
	}
	req.Header.Add("accept", "application/json")
	req.Header.Add("Authorization", "Bearer "+c.apiToken)

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return MoviesResponse{}, err
	}
	defer resp.Body.Close()

	dat, err := io.ReadAll(resp.Body)
	if err != nil {
		return MoviesResponse{}, err
	}

	var moviesResp MoviesResponse
	err = json.Unmarshal(dat, &moviesResp)
	if err != nil {
		return MoviesResponse{}, err
	}

	return moviesResp, nil
}
