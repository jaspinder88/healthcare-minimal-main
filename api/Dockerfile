# FROM golang:1.23-alpine AS builder
# WORKDIR /src
# RUN apk add --no-cache git
# COPY go.mod go.sum ./
# RUN go mod download
# COPY . .
# RUN CGO_ENABLED=0 GOOS=linux go build -v -o /out/healthcare .
# FROM alpine:3.18
# RUN apk add --no-cache ca-certificates
# COPY --from=builder /out/healthcare /app/healthcare
# WORKDIR /app
# EXPOSE 8080


# ENTRYPOINT ["/app/healthcare"]
FROM golang:1.23-alpine
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o healthcare .
EXPOSE 8080
CMD ["/app"]