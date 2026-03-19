from utils.db import get_db
from datetime import datetime

def create_assignment(asset_id, user_id, assigned_by, notes):
    db = get_db()
    cursor = db.cursor()

    query = """
    INSERT INTO assignments 
    (asset_id, user_id, assigned_by, notes, assigned_date)
    VALUES (%s, %s, %s, %s, %s)
    """

    cursor.execute(query, (
        int(asset_id),
        int(user_id),
        int(assigned_by),
        notes,
        datetime.now()
    ))

    db.commit()

    return cursor.lastrowid


def get_all_assignments():
    db = get_db()
    cursor = db.cursor()

    cursor.execute("SELECT * FROM assignments")
    return cursor.fetchall()


def return_assignment(id):
    db = get_db()
    cursor = db.cursor()

    query = """
    UPDATE assignments
    SET return_date = %s
    WHERE id = %s
    """

    cursor.execute(query, (datetime.now(), id))
    db.commit()