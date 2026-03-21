import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv
from config.settings import EMAIL_ADDRESS, EMAIL_PASSWORD
from models.budget_model import (
    create_or_update_budget as model_upsert,
    get_budgets as model_get_list,
    delete_budget as model_delete,
    get_budget_with_spent
)
from schemas.budget_schemas import BudgetCreate
from fastapi import HTTPException, status




async def set_budget(data: BudgetCreate, user_id: str):
    budget_data = {
        **data.model_dump(),
        "user_id": user_id
    }
    budget = await model_upsert(budget_data)
    budget["id"] = str(budget.pop("_id"))
    return budget


async def get_budgets(user_id: str, month: str = None):
    if month:
        return await get_budget_with_spent(user_id, month)

    budgets = await model_get_list(user_id)
    for b in budgets:
        b["id"] = str(b.pop("_id"))
    return budgets


async def delete_budget(budget_id: str, user_id: str):
    deleted = await model_delete(budget_id, user_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Budget not found"
        )
    return {"message": "Budget deleted successfully"}




#SEND BUDGET ALERT

def send_budget_alert(to_email: str, user_name: str, category_name: str, budget_amount: float, spent_amount: float, percentage: float, currency_symbol: str = "$"):
    try:
        msg = EmailMessage()
        msg['Subject'] = f'Budget alert regarding {category_name}'
        msg['From'] = EMAIL_ADDRESS
        msg['To'] = to_email

        with open('templates/email/budget.html', 'r', encoding='utf-8') as f:
            html_content = f.read()

        html_content = html_content.replace('{user_name}', user_name)
        html_content = html_content.replace('{category_name}', category_name.capitalize())
        html_content = html_content.replace('{budget_amount}', f"{currency_symbol}{budget_amount:,.2f}")
        html_content = html_content.replace('{spent_amount}', f"{currency_symbol}{spent_amount:,.2f}")
        html_content = html_content.replace('{percentage}', f"{percentage:.1f}")
        html_content = html_content.replace('{dashboard_url}', "http://localhost:5173/")

        plain_text = f"Hello {user_name},\n\nYou have spent {currency_symbol}{spent_amount:,.2f} of your {currency_symbol}{budget_amount:,.2f} budget for {category_name} ({percentage:.1f}%).\n\nPlease review your dashboard."
        msg.set_content(plain_text)
        msg.add_alternative(html_content, subtype='html')

        with smtplib.SMTP('smtp.gmail.com', 587) as smtp:
            smtp.ehlo()
            smtp.starttls()
            smtp.ehlo()
            if EMAIL_ADDRESS and EMAIL_PASSWORD:
                smtp.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
                smtp.send_message(msg)
                print(f"[BUDGET EMAIL] Alert sent to {to_email}")
    except Exception as e:
        import traceback
        traceback.print_exc()

