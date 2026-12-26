from roboter import *

# Folge den Schildern zum Paket.
# Merk dir, was er liest.
weg = []

# Nimm das Paket und dreh um.

# Liest die Liste von hinten:
for i in range(len(weg)):
    schild = weg[len(weg) - 1 - i]
    print(schild)   # ersetz das
