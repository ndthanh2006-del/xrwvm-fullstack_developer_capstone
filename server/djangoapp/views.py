import json
from pathlib import Path
from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Review

DATA_DIR = Path(settings.BASE_DIR) / "database" / "data"

def read_data(filename, key):
    try:
        with open(DATA_DIR / filename, encoding="utf-8") as file:
            return json.load(file).get(key, [])
    except (OSError, json.JSONDecodeError):
        return []

def json_body(request):
    try:
        return json.loads(request.body.decode("utf-8") or "{}")
    except (UnicodeDecodeError, json.JSONDecodeError):
        return {}

def sentiment_for(text):
    words = set(str(text).lower().replace(".", " ").replace(",", " ").split())
    positive = {"fantastic", "great", "excellent", "good", "amazing", "friendly", "helpful", "wonderful", "love", "best", "awesome", "services"}
    negative = {"bad", "poor", "terrible", "awful", "rude", "worst", "hate", "slow", "unhelpful"}
    score = len(words & positive) - len(words & negative)
    return "positive" if score > 0 else "negative" if score < 0 else "neutral"

@csrf_exempt
def login_user(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    data = json_body(request)
    username = data.get("userName") or data.get("username", "")
    user = authenticate(request, username=username, password=data.get("password", ""))
    if user:
        login(request, user)
        return JsonResponse({"userName": username, "status": "Authenticated"})
    return JsonResponse({"userName": username, "status": "Invalid credentials"}, status=401)

@csrf_exempt
def logout_request(request):
    logout(request)
    return JsonResponse({"status": "Logged out"})

@csrf_exempt
def registration(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    data = json_body(request)
    username = data.get("userName") or data.get("username", "")
    password = data.get("password", "")
    email = data.get("email", "")
    first = data.get("firstName", "")
    last = data.get("lastName", "")
    if not all([username, password, email, first, last]):
        return JsonResponse({"status": "All fields are required"}, status=400)
    if User.objects.filter(username=username).exists():
        return JsonResponse({"status": "Username already exists"}, status=400)
    User.objects.create_user(username=username, password=password, email=email,
                             first_name=first, last_name=last)
    return JsonResponse({"status": "Registered", "userName": username}, status=201)

def get_dealerships(request, state=None):
    dealers = read_data("dealerships.json", "dealerships")
    if state and state.lower() not in ("all", "all states"):
        dealers = [d for d in dealers if d.get("state", "").lower() == state.lower()
                   or d.get("st", "").lower() == state.lower()]
    return JsonResponse({"status": 200, "dealers": dealers})

def get_dealer_details(request, dealer_id):
    dealer = [d for d in read_data("dealerships.json", "dealerships")
              if int(d.get("id", -1)) == int(dealer_id)]
    return JsonResponse({"status": 200 if dealer else 404, "dealer": dealer})

def get_dealer_reviews(request, dealer_id):
    reviews = [r for r in read_data("reviews.json", "reviews")
               if int(r.get("dealership", -1)) == int(dealer_id)]
    for review in reviews:
        review["sentiment"] = sentiment_for(review.get("review", ""))
    for review in Review.objects.filter(dealership=dealer_id).order_by("-created_at"):
        reviews.append({
            "id": review.id, "name": review.name, "dealership": review.dealership,
            "review": review.review, "purchase": review.purchase,
            "purchase_date": review.purchase_date, "car_make": review.car_make,
            "car_model": review.car_model, "car_year": review.car_year,
            "sentiment": review.sentiment
        })
    return JsonResponse({"status": 200, "reviews": reviews})

@csrf_exempt
def add_review(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    if not request.user.is_authenticated:
        return JsonResponse({"status": "Login required"}, status=401)
    data = json_body(request)
    required = ["dealership", "review", "purchase_date", "car_make", "car_model", "car_year"]
    if any(data.get(key) in (None, "") for key in required):
        return JsonResponse({"status": "All review fields are required"}, status=400)
    review = Review.objects.create(
        name=data.get("name") or request.user.get_full_name() or request.user.username,
        dealership=int(data["dealership"]), review=str(data["review"]),
        purchase=bool(data.get("purchase", True)), purchase_date=str(data["purchase_date"]),
        car_make=str(data["car_make"]), car_model=str(data["car_model"]),
        car_year=int(data["car_year"]), sentiment=sentiment_for(data["review"])
    )
    return JsonResponse({"status": 200, "review_id": review.id, "sentiment": review.sentiment})

def get_cars(request):
    cars = read_data("car_records.json", "cars")
    unique, seen = [], set()
    for car in cars:
        key = (car.get("make"), car.get("model"))
        if key not in seen:
            seen.add(key)
            unique.append({"CarMake": key[0], "CarModel": key[1]})
    return JsonResponse({"status": 200, "CarModels": unique})

def get_car_makes(request):
    makes = sorted({car.get("make") for car in read_data("car_records.json", "cars") if car.get("make")})
    return JsonResponse({"status": 200, "CarMakes": makes})

def analyze_review(request, text):
    return JsonResponse({"sentiment": sentiment_for(text)})
