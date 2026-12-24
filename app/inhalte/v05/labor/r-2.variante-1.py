from roboter import *

pakete = 0
for schritt in range(1, 10):
    vor()
    if paket_da():
        pakete = pakete + 1
print(f"Im Gang liegen {pakete} Pakete.")
