"""
Backend API Tests for Arabic Literature Trivia Game
Tests: GET /api/questions, GET /api/leaderboard, POST /api/leaderboard
"""
import pytest
import requests
import os
from pathlib import Path
from dotenv import load_dotenv

# Load frontend .env to get EXPO_PUBLIC_BACKEND_URL
frontend_env = Path(__file__).parent.parent.parent / 'frontend' / '.env'
load_dotenv(frontend_env)

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', 'https://celestial-island.preview.emergentagent.com').rstrip('/')

class TestQuestionsAPI:
    """Test GET /api/questions endpoint"""

    def test_get_questions_success(self):
        """Test that questions endpoint returns 105 questions"""
        response = requests.get(f"{BASE_URL}/api/questions")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        assert len(data) == 105, f"Expected 105 questions, got {len(data)}"
        print(f"✓ GET /api/questions returned {len(data)} questions")

    def test_questions_structure(self):
        """Test that each question has required fields"""
        response = requests.get(f"{BASE_URL}/api/questions")
        assert response.status_code == 200
        
        data = response.json()
        first_question = data[0]
        
        # Check required fields
        required_fields = ['id', 'question', 'options', 'correct_answer', 'difficulty', 'category']
        for field in required_fields:
            assert field in first_question, f"Missing field: {field}"
        
        # Validate data types
        assert isinstance(first_question['id'], str), "id should be string"
        assert isinstance(first_question['question'], str), "question should be string"
        assert isinstance(first_question['options'], list), "options should be list"
        assert len(first_question['options']) == 4, "Should have 4 options"
        assert isinstance(first_question['correct_answer'], int), "correct_answer should be int"
        assert 0 <= first_question['correct_answer'] <= 3, "correct_answer should be 0-3"
        assert isinstance(first_question['difficulty'], int), "difficulty should be int"
        assert isinstance(first_question['category'], str), "category should be string"
        
        # Check no MongoDB _id in response
        assert '_id' not in first_question, "MongoDB _id should be excluded"
        
        print(f"✓ Question structure validated: {list(first_question.keys())}")

    def test_questions_sorted_by_difficulty(self):
        """Test that questions are sorted by difficulty"""
        response = requests.get(f"{BASE_URL}/api/questions")
        assert response.status_code == 200
        
        data = response.json()
        difficulties = [q['difficulty'] for q in data]
        
        # Check if sorted
        assert difficulties == sorted(difficulties), "Questions should be sorted by difficulty"
        print(f"✓ Questions sorted by difficulty: {difficulties[:10]}...")


class TestLeaderboardAPI:
    """Test GET /api/leaderboard and POST /api/leaderboard endpoints"""

    def test_get_leaderboard_success(self):
        """Test that leaderboard endpoint returns successfully"""
        response = requests.get(f"{BASE_URL}/api/leaderboard")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"✓ GET /api/leaderboard returned {len(data)} entries")

    def test_post_leaderboard_create_and_verify(self):
        """Test creating a leaderboard entry and verifying persistence"""
        # Create test entry
        test_entry = {
            "player_name": "TEST_مختبر",
            "final_level": 5,
            "final_score": 2500
        }
        
        create_response = requests.post(
            f"{BASE_URL}/api/leaderboard",
            json=test_entry,
            headers={"Content-Type": "application/json"}
        )
        assert create_response.status_code == 200, f"Expected 200, got {create_response.status_code}"
        
        created_entry = create_response.json()
        
        # Validate response structure
        assert 'id' in created_entry, "Response should include id"
        assert 'timestamp' in created_entry, "Response should include timestamp"
        assert created_entry['player_name'] == test_entry['player_name']
        assert created_entry['final_level'] == test_entry['final_level']
        assert created_entry['final_score'] == test_entry['final_score']
        assert '_id' not in created_entry, "MongoDB _id should be excluded"
        
        print(f"✓ POST /api/leaderboard created entry: {created_entry['player_name']}")
        
        # Verify persistence with GET
        get_response = requests.get(f"{BASE_URL}/api/leaderboard")
        assert get_response.status_code == 200
        
        all_entries = get_response.json()
        # Find our test entry
        test_entries = [e for e in all_entries if e['player_name'] == test_entry['player_name']]
        assert len(test_entries) > 0, "Created entry should be in leaderboard"
        
        print(f"✓ Entry verified in GET /api/leaderboard")

    def test_leaderboard_sorted_by_score(self):
        """Test that leaderboard is sorted by score descending"""
        # Create multiple test entries
        test_entries = [
            {"player_name": "TEST_Player1", "final_level": 3, "final_score": 1500},
            {"player_name": "TEST_Player2", "final_level": 7, "final_score": 5000},
            {"player_name": "TEST_Player3", "final_level": 5, "final_score": 2500},
        ]
        
        for entry in test_entries:
            requests.post(f"{BASE_URL}/api/leaderboard", json=entry)
        
        # Get leaderboard
        response = requests.get(f"{BASE_URL}/api/leaderboard")
        assert response.status_code == 200
        
        data = response.json()
        scores = [e['final_score'] for e in data]
        
        # Check if sorted descending
        assert scores == sorted(scores, reverse=True), "Leaderboard should be sorted by score descending"
        print(f"✓ Leaderboard sorted by score (top 5): {scores[:5]}")

    def test_leaderboard_entry_structure(self):
        """Test leaderboard entry has all required fields"""
        # Create a test entry first
        test_entry = {
            "player_name": "TEST_StructureCheck",
            "final_level": 10,
            "final_score": 15000
        }
        
        response = requests.post(f"{BASE_URL}/api/leaderboard", json=test_entry)
        assert response.status_code == 200
        
        entry = response.json()
        
        # Check all required fields
        required_fields = ['id', 'player_name', 'final_level', 'final_score', 'timestamp']
        for field in required_fields:
            assert field in entry, f"Missing field: {field}"
        
        # Validate types
        assert isinstance(entry['id'], str), "id should be string"
        assert isinstance(entry['player_name'], str), "player_name should be string"
        assert isinstance(entry['final_level'], int), "final_level should be int"
        assert isinstance(entry['final_score'], int), "final_score should be int"
        assert isinstance(entry['timestamp'], str), "timestamp should be string (ISO format)"
        
        print(f"✓ Leaderboard entry structure validated")


class TestRootAPI:
    """Test root API endpoint"""

    def test_root_endpoint(self):
        """Test that root API endpoint returns welcome message"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        
        data = response.json()
        assert 'message' in data, "Root should return message"
        print(f"✓ GET /api/ returned: {data['message']}")


@pytest.fixture(scope="session", autouse=True)
def cleanup_test_data():
    """Cleanup test data after all tests"""
    yield
    # Note: In production, you'd want to delete test entries here
    # For now, we just log
    print("\n✓ All backend tests completed")
