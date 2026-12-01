# typischer Denkfehler: der Merker beginnt bei 0
werte = [-4, -9, -2, -7]
groesste = 0
for w in werte:
    if w > groesste:
        groesste = w
print(f"Größte: {groesste}")
