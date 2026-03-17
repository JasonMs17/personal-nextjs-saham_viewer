import json
import pandas as pd

with open("data.json", "r", encoding="utf-8") as f:
    d = json.load(f)

p = d["Profiles"][0]

row = {
    "KodeEmiten": p["KodeEmiten"],
    "NamaEmiten": p["NamaEmiten"],
    "Sektor": p["Sektor"],
    "SubSektor": p["SubSektor"],
    "Industri": p["Industri"],
    "Alamat": p["Alamat"],
    "Website": p["Website"],
    "Email": p["Email"],

    # Direktur (join)
    "Direktur": "; ".join(
        f'{x["Nama"]} ({x["Jabatan"]})' for x in d["Direktur"]
    ),

    # Komisaris
    "Komisaris": "; ".join(
        f'{x["Nama"]} ({x["Jabatan"]})' for x in d["Komisaris"]
    ),

    # Pemegang Saham
    "PemegangSaham": "; ".join(
        f'{x["Nama"]} {x["Persentase"]}%' for x in d["PemegangSaham"]
        if x["Persentase"] > 0
    ),

    # Dividen
    "Dividen": "; ".join(
        f'{x["TahunBuku"]} bayar {x["TanggalPembayaran"]}'
        for x in d["Dividen"]
    )
}

df = pd.DataFrame([row])
df.to_csv("emiten_uang_flat.csv", index=False)
