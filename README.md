# Business Listings Dashboard

A full-stack Business Listings Dashboard built using **Python, FastAPI, MySQL, React, and Vite**. The application collects business information from OpenStreetMap, stores listings in a MySQL database, provides REST APIs for data aggregation, and displays interactive business analytics through a React dashboard.

## Project Overview

The project provides a centralized platform to collect, store, analyze, and visualize business listings across different cities.

The system supports bulk data insertion, duplicate prevention, and city-wise, category-wise, and source-wise analytics.

### Dataset Summary

| Metric | Value |
|---|---:|
| Total Business Listings | 546 |
| Cities Covered | 4 |
| Business Categories | 48 |
| Data Sources | 1 |
| Listings with Phone Numbers | 42 |
| Listings without Phone Numbers | 504 |

**Cities covered:** Jaipur, Kolkata, Chennai, and Hyderabad.

**Data source:** OpenStreetMap through the Overpass API.

## Features

- Collect business listings using Python and the OpenStreetMap Overpass API.
- Store business information in a MySQL database.
- Bulk insert multiple listings through FastAPI.
- Prevent duplicate records using business name, city, and address.
- Display total listings, cities, categories, and sources.
- Generate city-wise business counts.
- Generate category-wise business counts.
- Generate source-wise business counts.
- Display analytics through interactive charts.
- Provide REST API documentation using Swagger UI.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript |
| Backend | Python, FastAPI |
| Database | MySQL |
| ORM | SQLAlchemy |
| Database Driver | PyMySQL |
| Data Collection | Python Requests, OpenStreetMap Overpass API |
| Data Visualization | Recharts |
| API Documentation | Swagger UI |

## Project Structure

```text
honeybee-assignment/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   └── schemas.py
│   │
│   ├── scraper/
│   │   ├── fetch_osm.py
│   │   ├── load_to_api.py
│   │   ├── make_sample_data.py
│   │   └── listings.csv
│   │
│   ├── schema.sql
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── package.json
│   └── index.html
│
├── database_dump.sql
├── .gitignore
├── package-lock.json
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Python 3.12
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd honeybee-assignment
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### 2. Database Setup

Start your MySQL server.

Create the database:

```sql
CREATE DATABASE business_listings
CHARACTER SET utf8mb4;
```

Import the provided database dump using MySQL Workbench:

1. Open MySQL Workbench.
2. Select Server → Data Import.
3. Select Import from Self-Contained File.
4. Choose `database_dump.sql`.
5. Select the target schema `business_listings`.
6. Start the import.

Alternatively, use the MySQL command line:

```bash
mysql -u root -p business_listings < database_dump.sql
```

The main table is:

`listing_master`

It contains:

- id
- business_name
- category
- city
- address
- phone
- source
- created_at

### 3. Backend Setup

Open a terminal in the project root:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file by copying `.env.example`:

```powershell
Copy-Item .env.example .env
```

Update the database connection string inside `.env` with your own MySQL credentials:

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/business_listings
```

Replace `YOUR_PASSWORD` with your local MySQL password.

Start the FastAPI server:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend URL:

http://127.0.0.1:8000

Swagger API documentation:

http://127.0.0.1:8000/docs

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the dashboard:

http://localhost:5173

Ensure that the backend server is running before opening the dashboard.

## API Endpoints

The FastAPI backend provides the following endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API health check |
| POST | `/listings/bulk` | Bulk insert business listings |
| GET | `/dashboard/summary` | Overall dashboard statistics |
| GET | `/dashboard/city-wise` | Business count by city |
| GET | `/dashboard/category-wise` | Business count by category |
| GET | `/dashboard/source-wise` | Business count by source |

Interactive API documentation is available at `/docs`.

## Data Collection Approach

Business listings are collected using the OpenStreetMap Overpass API.

The scraper retrieves available business and point-of-interest information and maps it into the following fields:

- Business name
- Category
- City
- Address
- Phone number
- Source

The collected data is stored in a CSV file before being loaded into MySQL through the FastAPI bulk insertion endpoint.

The current dataset contains 546 listings across four cities.

OpenStreetMap was selected as the data source because it provides openly accessible geographic and business-related information.

## Duplicate Handling

To avoid inserting the same business multiple times, the backend checks existing records using a combination of:

- Business name
- City
- Address

Existing records are skipped during bulk insertion.

This makes repeated CSV uploads safer and prevents duplicate records based on these fields.

## Challenges Faced

- Handling temporary Overpass API server errors and request failures.
- Working with incomplete business information from OpenStreetMap.
- Managing missing phone numbers and inconsistent category tags.
- Preventing duplicate records during bulk insertion.
- Configuring communication between React and FastAPI using CORS.
- Managing MySQL database connections and SQLAlchemy dependencies.

## Data Limitations

- The current database contains 546 listings across four cities.
- Phone numbers are available for only 42 listings; the remaining records do not contain phone numbers.
- Business information depends on the completeness of OpenStreetMap records.
- The scraper may return fewer records when the Overpass API is unavailable or rate-limited.
- The dataset represents the collected listings and should not be interpreted as a complete directory of businesses in the covered cities.

## Future Improvements

- Expand business coverage to additional cities.
- Improve category normalization and address extraction.
- Add pagination and search filters.
- Add automated scheduled data collection.
- Improve error handling and retry mechanisms for the scraper.
- Add more dashboard filters and visualizations.

## License and Data Attribution

Business data is sourced from OpenStreetMap contributors.

OpenStreetMap data is available under the Open Database License (ODbL).

Data attribution: https://www.openstreetmap.org/copyright

## Author

**Rubi Kumari**

GitHub: https://github.com/Rubi495

LinkedIn: https://www.linkedin.com/in/rubi-kumari-70235b2b2/
