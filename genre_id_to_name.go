package main

import (
	"strconv"
	"strings"
)

func IDToName(ids []int) string {
	lookup := make(map[string]struct{})
	for _, v := range ids {
		lookup[strconv.Itoa(v)] = struct{}{}
	}

	var filtered []string
	for _, m := range mymap {
		if _, exists := lookup[m["id"]]; exists {
			filtered = append(filtered, m["name"])
		}
	}
	return strings.Join(filtered, ", ")

}

func GenresListToString(genres Genres) string {
	genreNames := []string{}
	for _, genre := range genres {
		genreNames = append(genreNames, genre.Name)
	}
	return strings.Join(genreNames, ",")

}

type Genres []struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

type MyMap map[string]string

var mymap = []MyMap{
	{
		"id":   "28",
		"name": "Action",
	},
	{
		"id":   "12",
		"name": "Adventure",
	},
	{
		"id":   "16",
		"name": "Animation",
	},
	{
		"id":   "35",
		"name": "Comedy",
	},
	{
		"id":   "80",
		"name": "Crime",
	},
	{
		"id":   "99",
		"name": "Documentary",
	},
	{
		"id":   "18",
		"name": "Drama",
	},
	{
		"id":   "10751",
		"name": "Family",
	},
	{
		"id":   "14",
		"name": "Fantasy",
	},
	{
		"id":   "36",
		"name": "History",
	},
	{
		"id":   "27",
		"name": "Horror",
	},
	{
		"id":   "10402",
		"name": "Music",
	},
	{
		"id":   "9648",
		"name": "Mystery",
	},
	{
		"id":   "10749",
		"name": "Romance",
	},
	{
		"id":   "878",
		"name": "Science Fiction",
	},
	{
		"id":   "10770",
		"name": "TV Movie",
	},
	{
		"id":   "53",
		"name": "Thriller",
	},
	{
		"id":   "10752",
		"name": "War",
	},
	{
		"id":   "37",
		"name": "Western",
	},
}
