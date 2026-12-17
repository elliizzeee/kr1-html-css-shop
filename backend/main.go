package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"sync"
	"time"
)

type Item struct {
	Name  string `json:"name"`
	Price int    `json:"price"`
	Qty   int    `json:"qty"`
}

type Order struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	Phone     string    `json:"phone"`
	Email     string    `json:"email"`
	Address   string    `json:"address"`
	Delivery  string    `json:"delivery"`
	Payment   string    `json:"payment"`
	Items     []Item    `json:"items"`
	Total     int       `json:"total"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"created_at"`
}

type Profile struct {
	Name  string `json:"name"`
	Email string `json:"email"`
	Phone string `json:"phone"`
}

var (
	mu       sync.Mutex
	orders   []Order
	profile  Profile
	ordersFn = "orders.json"
	profFn   = "profile.json"
)

func load() {
	if data, err := os.ReadFile(ordersFn); err == nil {
		json.Unmarshal(data, &orders)
	}
	if data, err := os.ReadFile(profFn); err == nil {
		json.Unmarshal(data, &profile)
	}
}

func saveOrders() {
	data, _ := json.MarshalIndent(orders, "", "  ")
	os.WriteFile(ordersFn, data, 0644)
}

func saveProfile() {
	data, _ := json.MarshalIndent(profile, "", "  ")
	os.WriteFile(profFn, data, 0644)
}

func cors(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
}

func handleOrders(w http.ResponseWriter, r *http.Request) {
	cors(w)
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	mu.Lock()
	defer mu.Unlock()

	if r.Method == http.MethodGet {
		w.Header().Set("Content-Type", "application/json")
		if orders == nil {
			orders = []Order{}
		}
		json.NewEncoder(w).Encode(orders)
		return
	}

	if r.Method == http.MethodPost {
		var o Order
		if err := json.NewDecoder(r.Body).Decode(&o); err != nil {
			http.Error(w, err.Error(), 400)
			return
		}
		o.ID = len(orders) + 1
		o.Status = "Оформлен"
		o.CreatedAt = time.Now()
		orders = append(orders, o)
		saveOrders()
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(o)
		return
	}

	http.Error(w, "method not allowed", 405)
}

func handleProfile(w http.ResponseWriter, r *http.Request) {
	cors(w)
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	mu.Lock()
	defer mu.Unlock()

	if r.Method == http.MethodGet {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(profile)
		return
	}

	if r.Method == http.MethodPost {
		var p Profile
		if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
			http.Error(w, err.Error(), 400)
			return
		}
		profile = p
		saveProfile()
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(profile)
		return
	}

	http.Error(w, "method not allowed", 405)
}

func main() {
	load()

	// Сайт лежит на уровень выше папки backend
	staticDir := "../"
	if _, err := os.Stat(staticDir + "index.html"); err != nil {
		staticDir = "."
	}

	http.HandleFunc("/api/orders", handleOrders)
	http.HandleFunc("/api/profile", handleProfile)
	http.Handle("/", http.FileServer(http.Dir(staticDir)))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Server started on http://localhost:%s", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}
