def hoch(a, b):
    erg = 1
    for i in range(b):
        s = 0
        for j in range(a):
            s = s + erg
        erg = s
    print(erg)

a = int(input("a: "))
b = int(input("b: "))
print(f"{a} hoch {b} ist {hoch(a, b)}")
