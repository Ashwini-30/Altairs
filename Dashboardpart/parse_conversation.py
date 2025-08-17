from graphviz import Digraph

# Create feature flow diagram
flow = Digraph("Elyx_App_Flow", format="png")
flow.attr(rankdir="LR", size="10")

# Nodes
flow.node("Onboarding", "Onboarding\n(Profile + Goals + Wearables)")
flow.node("Dashboard", "Home Dashboard\n(Health Score + Trends)")
flow.node("Protocols", "Protocols & Experiments\n(Assigned + Tracked)")
flow.node("Chat", "Concierge Chat\n(AI + Specialists)")
flow.node("Data", "Data Integration\n(Wearables + Labs + Logs)")
flow.node("Reports", "Reports & Reviews\n(Weekly, Monthly, Quarterly)")
flow.node("Notifs", "Smart Notifications\n(Reminders + Nudges)")

# Edges
flow.edge("Onboarding", "Dashboard")
flow.edge("Dashboard", "Protocols")
flow.edge("Dashboard", "Chat")
flow.edge("Dashboard", "Data")
flow.edge("Protocols", "Reports")
flow.edge("Chat", "Reports")
flow.edge("Data", "Reports")
flow.edge("Reports", "Dashboard")
flow.edge("Dashboard", "Notifs")

# Render diagram
file_path = "/mnt/data/elyx_feature_flow"
flow.render(file_path, view=False)

file_path + ".png"
