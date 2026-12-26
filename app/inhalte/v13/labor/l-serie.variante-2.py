n = int(input("Anzahl: "))
folge = []
for i in range(n):
    folge.append(int(input()))
beste = 1
serie = 1
for i in range(1, n):
    if folge[i] == folge[i - 1]:
        serie = serie + 1
        if serie > beste:
            beste = serie
    else:
        serie = 1
print(f"Serie: {beste}")
