# Generated for the AutoReview Review model.
from django.db import migrations, models

class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="Review",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=120)),
                ("dealership", models.IntegerField(db_index=True)),
                ("review", models.TextField()),
                ("purchase", models.BooleanField(default=True)),
                ("purchase_date", models.CharField(max_length=20)),
                ("car_make", models.CharField(max_length=80)),
                ("car_model", models.CharField(max_length=80)),
                ("car_year", models.IntegerField()),
                ("sentiment", models.CharField(default="neutral", max_length=20)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
        ),
    ]
