tipp = int(input("Dein Tipp: "))
# Fehler: hoch und niedrig vertauscht
if tipp == 7:
    print("Treffer")
elif tipp < 7:
    print("Zu hoch")
else:
    print("Zu niedrig")
