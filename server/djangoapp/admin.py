from django.contrib import admin
from .models import Review

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "dealership", "sentiment", "created_at")
    list_filter = ("sentiment", "dealership")
    search_fields = ("name", "review")
