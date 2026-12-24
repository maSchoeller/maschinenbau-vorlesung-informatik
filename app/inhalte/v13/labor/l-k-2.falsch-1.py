# typischer Denkfehler: der alte größte Wert wird nicht zum zweitgrößten
werte = [4, 9, 2, 7]
groesste = werte[0]
zweite = werte[1]
for w in werte:
    if w > groesste:
        groesste = w
    elif w > zweite and w != groesste:
        zweite = w
print(zweite)
