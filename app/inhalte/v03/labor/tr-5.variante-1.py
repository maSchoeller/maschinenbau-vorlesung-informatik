tipp = int(input("Dein Tipp: "))
print("Dein Tipp war", tipp)
if tipp == 7:
    print("Treffer!!")
elif tipp > 7:
    print("Der Tipp ist zu hoch.")
else:
    print("Der Tipp ist zu niedrig.")
