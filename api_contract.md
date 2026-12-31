# API contract: Team Availability Tracker

## GET /members
200 OK:
```json
[{"id":1,"name":"...","role":"Project lead","available":true}]
```
`available` is a real JSON boolean (true / false), not 1 / 0 or "true".

## PATCH /members/<id>
JSON body: `{"available": false}`

| Situation | Status | Body |
|---|---:|---|
| Saved | 200 | Updated member object |
| Body not JSON, not an object, or available missing | 400 | `{"error":"Send {\"available\": true} or false."}` |
| available is not a boolean | 400 | Same validation error |
| Unknown member ID | 404 | `{"error":"No member with id 99."}` |

The page changes a card only after a 200 response, using the value returned by the server.
