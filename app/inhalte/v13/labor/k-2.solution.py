werte = [4, 9, 2, 7]
groesste = werte[0]
zweite = werte[1]
if zweite > groesste:
    groesste = werte[1]
    zweite = werte[0]
for w in werte:
    if w > groesste:
        zweite = groesste
        groesste = w
    elif w > zweite and w != groesste:
        zweite = w
print(zweite)
