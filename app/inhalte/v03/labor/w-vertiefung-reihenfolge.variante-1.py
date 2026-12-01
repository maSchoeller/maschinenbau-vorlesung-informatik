h = int(input("Welche Stunde ist es? "))
if h < 6:
    tageszeit = "nacht"
elif h < 12:
    tageszeit = "vormittag"
elif h < 18:
    tageszeit = "nachmittag"
else:
    tageszeit = "abend"
print("Es ist " + tageszeit + ".")
