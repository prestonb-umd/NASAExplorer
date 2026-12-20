# NASA Explorer Developer Manual

## 1. Project Overview

NASA Explorer is a web application that allows users to explore NASA astronomy pictures, search for pictures by date, save favorites, and learn about space.

The application uses a frontend built with HTML, CSS, and JavaScript. Its backend uses Node.js and Express. Supabase is used to store saved favorite pictures.

The application also uses Chart.js to display saved picture statistics and Swiper.js to create an interactive favorites carousel.

## 2. Project Structure
NASA-Explorer/
│
├── docs/
│   └── developer-manual.md
│
├── public/
│   ├── css/
│   │   └── styles.css
│   │
│   ├── js/
│   │   ├── favorites.js
│   │   ├── home.js
│   │   └── search.js
│   │
│   ├── index.html
│   ├── search.html
│   ├── favorites.html
│   ├── learn.html
│   └── about.html
│
├── .env
├── .gitignore
├── index.js
├── package.json
├── package-lock.json
└── README.md

## 3. Requirements

Developers need the following software:

- Node.js
- npm
- Visual Studio Code
- A Supabase account and project
- An internet connection

## 4. Installation

1. Clone the GitHub repository.
2. Open the project folder in Visual Studio Code.
3. Open the integrated terminal.
4. Install project dependencies:

   bash
npm install

5. Create a `.env` file in the main project directory.

6. Add the Supabase connection information:

   env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_key

## 5. Running the Application

Start the server using:

   bash
npm start

Open the application in a browser:
http://localhost:3000

The development script can also be used:

   bash
npm run dev

## 6. Dependencies

The project uses the following npm dependencies:

| Express | Creates the backend server and API routes |
| Supabase JS | Connects the backend to the Supabase database |
| dotenv | Loads environment variables |
| Nodemon | Restarts the server during development |

The frontend also uses:

| Chart.js | Displays a chart of saved pictures by year |
| Swiper.js | Creates the favorites image carousel |

## 7. API Documentation

All application API routes begin with /api.

### GET /api/apod

Retrieves the current Astronomy Picture of the Day information from NASA's astronomy data service.

**Method:** GET

**Parameters:** None

**Response:** Returns the picture date, title, explanation, image URL, media type, and copyright information.

### GET /api/apod/search?date=YYYY-MM-DD

Searches for an astronomy picture using a specific date.

**Method:** GET

**Query parameters:**
| date | Date to search, formatted as YYYY-MM-DD |

### GET /api/favorites

Retrieves all saved favorite pictures from Supabase.

**Method:** GET

**Parameters:** None

**Response:** Returns a collection of saved favorite records, ordered by creation date.

### POST /api/favorites

Saves an astronomy picture to the Supabase favorites table.

**Method:** POST

**Request body:**

   json
{
    "title": "Example Astronomy Picture",
    "image_url": "https://example.com/image.jpg",
    "explanation": "Example picture description.",
    "apod_date": "2025-01-15"
}

**Required fields:**

- title
- image_url
- apod_date

### DELETE /api/favorites/:id

Deletes a saved favorite using its database ID.

**Method:** DELETE

**URL parameter:**
| id | ID of the favorite to delete |

**Example:**

   text
/api/favorites/1

## 8. Database Information

The application uses Supabase to store favorite astronomy pictures.

The favorites table contains the following information:

| id | Unique favorite record ID |
| title | Picture title |
| image_url | Picture image URL |
| explanation | Description of the picture |
| apod_date | Date associated with the picture |
| created_at | Date the favorite was saved |

## 9. Testing

The following manual tests can be used to verify application functionality.

| Open the home page | Daily astronomy picture loads |
| Search using a valid date | Picture for that date appears |
| Search using an invalid date | Appropriate error message appears |
| Save a picture | Picture is added to Supabase |
| Open Favorites | Saved pictures appear |
| Remove a favorite | Picture is removed from the database and page |
| View the favorites chart | Chart displays saved pictures by year |
| Use the favorites carousel | Navigation moves between saved pictures |
| Navigate between pages | All navigation links work |

## 10. Known Issues

- Chart.js and Swiper.js require an internet connection because they are loaded from external CDNs.
- The application depends on the availability of NASA's external astronomy data service.
- Supabase must be configured correctly for favorite storage to work.
- The project currently has manual testing rather than an automated test suite.

## 11. Future Improvements

Potential improvements for future developers include:

- Add automated backend and frontend tests.
- Improve error handling when external services are unavailable.
- Add filtering and sorting options for saved favorites.
- Improve accessibility and keyboard navigation.
- Add additional astronomy data sources.
- Improve the mobile layout and user experience.
- Add user accounts so favorites can be associated with individual users.
