# 🚗 Smart Parking Management System

A full-stack parking management web app with a **Spring Boot** backend and a **React (Vite)** frontend.

---

## 📁 Project Structure

```
parking/
├── parking/        ← Spring Boot Backend (Java 17, H2 DB)
└── frontend/       ← React Frontend (Vite + Axios)
```

---

## ⚙️ Backend Setup (Spring Boot)

### Prerequisites
- Java 17+
- Maven (or use the included `mvnw` wrapper)

### Run
```bash
cd parking
./mvnw spring-boot:run
```
> On Windows: `mvnw.cmd spring-boot:run`

- API runs at: `http://localhost:8080`
- H2 Console: `http://localhost:8080/h2-console`
  - JDBC URL: `jdbc:h2:mem:parking_db`
  - Username: `sa`  |  Password: *(leave blank)*

---

## 🖥️ Frontend Setup (React + Vite)

### Prerequisites
- Node.js 18+

### Run
```bash
cd frontend
npm install
npm run dev
```
- App runs at: `http://localhost:5173`

---

## 🔗 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Login |

### Parking
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/parking/entry` | Park a vehicle |
| PUT | `/parking/exit/{id}` | Mark vehicle exit & calculate fee |
| GET | `/parking/all` | Get all vehicle records |
| GET | `/parking/active` | Get currently parked vehicles |
| GET | `/parking/available-slots` | Get list of free slot numbers |
| GET | `/parking/best-slot` | Suggest the best available slot |
| GET | `/parking/predict` | Get traffic level prediction |
| GET | `/parking/search?number=XYZ` | Search active vehicle by plate |
| DELETE | `/parking/clear` | Clear all records |

---

## 🗃️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.2, JPA, H2 |
| Frontend | React 19, Vite, Axios |
| Database | H2 (in-memory) |

---

## 📝 License
MIT
