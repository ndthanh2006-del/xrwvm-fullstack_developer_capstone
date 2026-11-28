from django.db import models

class Review(models.Model):
    name = models.CharField(max_length=120)
    dealership = models.IntegerField(db_index=True)
    review = models.TextField()
    purchase = models.BooleanField(default=True)
    purchase_date = models.CharField(max_length=20)
    car_make = models.CharField(max_length=80)
    car_model = models.CharField(max_length=80)
    car_year = models.IntegerField()
    sentiment = models.CharField(max_length=20, default="neutral")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - dealer {self.dealership}"
