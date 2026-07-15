import MetaTrader5 as mt5
import sys
import json
import os
from datetime import datetime, timedelta

def main():
    # Credentials from arguments or environment variables
    # For now, hardcoding based on user input for the prototype, 
    # but in production these should come from env vars.
    account = 295462939
    password = "Yafet@2016"
    server = "Exness-MT5Real27"

    # Initialize MT5
    # Check for custom path from environment variable
    custom_path = os.getenv("MT5_PATH")
    if custom_path and os.path.exists(custom_path):
        if not mt5.initialize(path=custom_path):
            print(json.dumps({"error": f"initialize() failed with custom path '{custom_path}', error code = {mt5.last_error()}"}))
            return
    # Try to initialize with default path first
    elif not mt5.initialize():
        # If default fails, try common Exness paths
        common_paths = [
            r"C:\Program Files\Exness MetaTrader 5\terminal64.exe",
            r"C:\Program Files (x86)\Exness MetaTrader 5\terminal64.exe",
            r"C:\Program Files\MetaTrader 5\terminal64.exe"
        ]
        
        initialized = False
        for path in common_paths:
            if os.path.exists(path):
                if mt5.initialize(path=path):
                    initialized = True
                    break
        
        if not initialized:
            print(json.dumps({"error": f"initialize() failed, error code = {mt5.last_error()}. Please ensure Exness MT5 is installed and running."}))
            return

    # Login
    authorized = mt5.login(account, password=password, server=server)
    if not authorized:
        print(json.dumps({"error": f"failed to connect at account #{account}, error code: {mt5.last_error()}"}))
        mt5.shutdown()
        return

    # Request trade history (e.g., last 30 days)
    from_date = datetime.now() - timedelta(days=30)
    to_date = datetime.now()
    
    # Get history of deals
    # We use history_deals_get to get actual executed trades
    deals = mt5.history_deals_get(from_date, to_date)

    if deals is None:
        print(json.dumps({"error": "No deals found or error fetching deals"}))
    elif len(deals) > 0:
        # Convert to list of dicts for JSON serialization
        deals_data = []
        for deal in deals:
            # Filtering for actual trades (entry in/out), skipping typical balance operations if needed
            # For now, return everything so the UI can filter
            deal_dict = deal._asdict()
            # Convert timestamp to string
            deal_dict['time'] = datetime.fromtimestamp(deal_dict['time']).isoformat()
            deals_data.append(deal_dict)
        
        print(json.dumps({"status": "success", "data": deals_data}))
    else:
        print(json.dumps({"status": "success", "data": []}))

    # Shutdown
    mt5.shutdown()

if __name__ == "__main__":
    main()
