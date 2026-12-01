n = int(input("Wie viele Augenzahlen? "))
a_summe = 0
b_summe = 0
for a in range(n):
    for b in range(n):
        a_summe = a_summe + 1
for a in range(n):
    for b in range(n - a):
        b_summe = b_summe + 1
print("Feste Fassung:", a_summe, "Durchläufe, abhängige Fassung:", b_summe, "Durchläufe")
