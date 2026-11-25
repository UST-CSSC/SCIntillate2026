import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import ErrorPage from './pages/ErrorPage.jsx'
import './index.css'
import './theme.css'
import './dashboard.css'
import './reviewers.css'
import './moodboard.css'
import './submission.css'
import './polish.css'

// A data router is what lets the Submit Project page block navigation (useBlocker).
const router = createBrowserRouter([{ path: '*', element: <App />, errorElement: <ErrorPage /> }])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)

import './calendar.css'
import './layout.css'
