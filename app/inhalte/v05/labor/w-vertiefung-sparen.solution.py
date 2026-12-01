geld = int(input("Startbetrag in Euro: "))
zins = int(input("Zinssatz in Prozent pro Jahr: "))
jahre = 0
while geld < 1000:
    geld = geld * (1 + zins / 100)
    jahre = jahre + 1
print(f"Jahre: {jahre}, Stand: {geld:.2f} Euro")
