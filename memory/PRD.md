# من سيربح المليون - Arabic Literature Trivia App

## Overview
Mobile trivia game app (Who Wants to Be a Millionaire) focused on Arabic literature, converted from web to React Native Expo.

## Features
- **105 Arabic literature questions** with increasing difficulty (15 levels)
- **3 Lifelines**: 50:50 (remove 2 wrong answers), Phone a Friend, Ask the Audience
- **Prize Ladder**: 500 to 100,000 dinars across 15 levels
- **Leaderboard**: Top scores saved to MongoDB
- **RTL Arabic UI**: Full right-to-left Arabic interface
- **Dark purple/pink theme**: Glowing neon aesthetic

## Screens
1. **Home (index.tsx)** - Player name input, start game, rules toggle, leaderboard link
2. **Game (game.tsx)** - Question display, 4 options, lifelines, prize ladder modal
3. **Results (results.tsx)** - Final score, level reached, play again
4. **Leaderboard (leaderboard.tsx)** - Top scores with rankings

## API Endpoints
- `GET /api/questions` - Returns all 105 questions
- `GET /api/leaderboard` - Returns top scores
- `POST /api/leaderboard` - Save a new score

## Tech Stack
- **Frontend**: React Native / Expo SDK 54, expo-router, expo-linear-gradient
- **Backend**: FastAPI, MongoDB (motor)
- **Database**: MongoDB with questions and leaderboard collections

## Business Enhancement
- Add social sharing of scores to increase virality
- Add daily challenges for user retention
