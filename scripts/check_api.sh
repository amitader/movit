#!/bin/bash

BASE_URL="http://localhost:8080/api"

echo "reseting database"
curl  -s -o /dev/null -w "%{http_code}\n" \
  --request POST \
  --url "$BASE_URL/admin/reset" \
  --header "Content-Type: application/json" \

# echo "creating user"
# curl -s -o /dev/null -w "%{http_code}\n" \
#   --request POST \
#   --url "$BASE_URL/users" \
#   --data '{"email":"test@example.com", "password":"secret"}' \

# echo "logging to the created user"
# TOKEN=$(curl  -s  \
#   --request POST \
#   --url "$BASE_URL/login" \
#   -H "Content-Type: application/json" \
#   -d '{"email":"test@example.com","password":"secret"}' | jq -r '.token')

# if [ -z "$TOKEN" ] || [ "$TOKEN" == "null" ]; then
#   echo "❌ Failed to get token"
#   exit 1
# fi

# echo "✅ Got token: $TOKEN"

# echo "user lists:"
# lists=$(curl -s\
#   --request GET \
#   --url "$BASE_URL/lists" \
#   --header "Authorization: Bearer $TOKEN" \ | jq -r '.[].Name')
# echo $lists

# echo "creating list"
# LIST_ID=$(curl -s  \
#   --request POST \
#   --url "$BASE_URL/lists" \
#   --header "Authorization: Bearer $TOKEN" \
#   --data '{"name":"My List"}'| jq -r '.id')

# if [ -z "$LIST_ID" ] || [ "$LIST_ID" == "null" ]; then
#   echo "❌ Failed to create list"
#   exit 1
# fi

# echo "✅ Got list id : $LIST_ID"

# echo "adding movie"
# curl -s -o /dev/null  -w "%{http_code}\n"\
#   --request POST \
#   --url "$BASE_URL/lists/$LIST_ID/movies" \
#   --header "Authorization: Bearer $TOKEN" \
#   --data '{"movie_id": 1061474}'

# echo "adding enother movie"
# curl -s -o /dev/null  -w "%{http_code}\n"\
#   --request POST \
#   --url "$BASE_URL/lists/$LIST_ID/movies" \
#   --header "Authorization: Bearer $TOKEN" \
#   --data '{"movie_id": 9659}'

# echo "checking list content"
# movies=$(curl -s \
#   --request GET \
#   --url "$BASE_URL/lists/$LIST_ID" \
#   --header "Authorization: Bearer $TOKEN" | jq -r '.[].Title')

# echo $movies

# echo "changing list name"
# curl -s -w "%{http_code}\n" \
#   --request PUT \
#   --url "$BASE_URL/lists/$LIST_ID" \
#   --header "Authorization: Bearer $TOKEN" \
#   --header "Content-Type: application/json" \
#   --data '{"name":"Still My List"}'

# echo "user lists:"
# new_list_name=$(curl -s\
#   --request GET \
#   --url "$BASE_URL/lists" \
#   --header "Authorization: Bearer $TOKEN" \ | jq -r '.[].Name')
# echo $new_list_name

# echo "remove movie from list"
# curl -s -o /dev/null  -w "%{http_code}\n"\
#   --request DELETE \
#   --url "$BASE_URL/lists/$LIST_ID/movies/9659" \
#   --header "Authorization: Bearer $TOKEN" 

# echo "checking list content"
# movies=$(curl -s \
#   --request GET \
#   --url "$BASE_URL/lists/$LIST_ID" \
#   --header "Authorization: Bearer $TOKEN" | jq -r '.[].Title')
# echo $movies

# echo "remove list"
# curl -s -o /dev/null  -w "%{http_code}\n"\
#   --request DELETE \
#   --url "$BASE_URL/lists/$LIST_ID" \
#   --header "Authorization: Bearer $TOKEN" 





