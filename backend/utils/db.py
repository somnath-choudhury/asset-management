# import MySQLdb

# def get_db():
#     return MySQLdb.connect(
#         host="localhost",
#         user="root",
#         passwd="0657",
#         db="asset_manager"
#     )

import MySQLdb
import os

def get_db():
    return MySQLdb.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        passwd=os.getenv("DB_PASSWORD"),
        db=os.getenv("DB_NAME")
    )