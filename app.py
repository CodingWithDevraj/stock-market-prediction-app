import streamlit as st
import yfinance as yf
import numpy as np
import matplotlib.pyplot as plt
from streamlit_option_menu import option_menu
from arch import arch_model
from scipy.stats import norm
import pandas as pd
import time

plt.style.use("seaborn-v0_8")

st.set_page_config(
    page_title="Options Analytics Dashboard",
    layout="wide"
)

st.markdown("""
<style>
/* Background */
.stApp {
    background-color: #0e1117;
    color: white;
}

/* Metrics cards */
[data-testid="metric-container"] {
    background-color: #1c1f26;
    padding: 15px;
    border-radius: 10px;
    border: 1px solid #2a2e39;
}

/* Headers */
h1, h2, h3 {
    color: #00FFAA;
}

/* Buttons */
.stButton>button {
    background-color: #00FFAA;
    color: black;
    border-radius: 8px;
}

/* Slider */
.stSlider {
    color: #00FFAA;
}
</style>
""", unsafe_allow_html=True)

st.markdown("""
<h1 style='text-align: center;'>📈 Options Analytics Dashboard</h1>
<p style='text-align: center; color: gray;'>
Real-time pricing • Monte Carlo simulation • Risk analysis
</p>
""", unsafe_allow_html=True)

st.markdown("---")


st.caption("Volatility Modeling and Option Pricing")

# -----------------------
# SIDEBAR NAVIGATION
# -----------------------

with st.sidebar:

    selected = option_menu(
        "Navigation",
        ["Options Dashboard", "Volatility Comparison"],
        icons=["graph-up", "bar-chart"],
        menu_icon="cast",
        default_index=0,
    )

# -----------------------
# OPTIONS DASHBOARD PAGE
# -----------------------

if selected == "Options Dashboard":

    # -----------------------
    # SIDEBAR ORGANIZATION
    # -----------------------
    
    st.sidebar.header("⚙️ Model Controls")
    
    st.sidebar.subheader("📊 Stock Selection")
    ticker = st.sidebar.text_input("Stock Ticker", "TSLA")
    
    st.sidebar.subheader("📈 Model Parameters")
    time_to_maturity = st.sidebar.number_input(
        "Time to Maturity (years)",
        value=0.5
    )

    risk_free_rate = st.sidebar.number_input(
        "Risk Free Rate",
        value=0.05
    )

    run_model = st.sidebar.button("Run Model")

    # -----------------------
    # RUN MODEL
    # -----------------------

    if run_model:

        data = yf.download(ticker, start="2020-01-01", progress=False)
        st.write("Columns:", data.columns)

# Fix column issue (important for Streamlit Cloud)
        if isinstance(data.columns, pd.MultiIndex):
            data.columns = data.columns.get_level_values(0)

# Retry if empty (cloud fix)
        if data.empty:
            time.sleep(2)
            data = yf.download(ticker, start="2020-01-01", progress=False)

# Final check
        if data.empty or "Close" not in data.columns:
            st.error("Failed to fetch data. Try AAPL, TSLA, RELIANCE.NS")
            st.stop()

        returns = np.log(data["Close"] / data["Close"].shift(1)).dropna()

        model = arch_model(returns * 100, vol="Garch", p=1, q=1)
        result = model.fit(disp="off")

        forecast = result.forecast(horizon=1)

        predicted_vol_daily = np.sqrt(forecast.variance.values[-1, :][0]) / 100
        sigma = predicted_vol_daily * np.sqrt(252)

        try:
            S = float(data["Close"].dropna().iloc[-1])
        except:
            st.error("Error reading stock price")
            st.stop()

        # store results so UI can update without rerunning model
        st.session_state["data"] = data
        st.session_state["sigma"] = sigma
        st.session_state["S"] = S
        st.session_state["model_run"] = True

    # -----------------------
    # IF MODEL HAS BEEN RUN
    # -----------------------

    if "model_run" in st.session_state:

        data = st.session_state["data"]
        sigma = st.session_state["sigma"]
        S = st.session_state["S"]

        st.metric("Current Stock Price", round(S,2))

        strike_price = st.slider(
            "Strike Price",
            min_value=float(S * 0.5),
            max_value=float(S * 1.5),
            value=float(S),
            step=1.0
        )

        # -----------------------
        # BLACK SCHOLES
        # -----------------------

        def black_scholes_call(S, K, T, r, sigma):

            d1 = (np.log(S/K) + (r + sigma**2/2)*T)/(sigma*np.sqrt(T))
            d2 = d1 - sigma*np.sqrt(T)

            return S*norm.cdf(d1) - K*np.exp(-r*T)*norm.cdf(d2)

        def black_scholes_put(S, K, T, r, sigma):

            d1 = (np.log(S/K) + (r + sigma**2/2)*T)/(sigma*np.sqrt(T))
            d2 = d1 - sigma*np.sqrt(T)

            return K*np.exp(-r*T)*norm.cdf(-d2) - S*norm.cdf(-d1)

        call_price = black_scholes_call(
            S, strike_price, time_to_maturity, risk_free_rate, sigma
        )

        put_price = black_scholes_put(
            S, strike_price, time_to_maturity, risk_free_rate, sigma
        )

        # -----------------------
        # TABS UI
        # -----------------------

        tab1, tab2, tab3, tab4, tab5, tab6 = st.tabs([
            "📊 Pricing",
            "📉 Volatility",
            "⚙ Greeks",
            "💰 Payoff",
            "🔍 Implied Volatility",
            "🎲 Monte Carlo"
        ])

        # -----------------------
        # PRICING TAB
        # -----------------------

        with tab1:

            fig, ax = plt.subplots(figsize=(10, 5))
            fig.patch.set_facecolor("#0e1117")
            ax.set_facecolor("#111111")

            ax.plot(data["Close"], color="#00FFAA", linewidth=2)

            ax.set_xlabel("Date", color="white", fontsize=12)
            ax.set_ylabel("Price", color="white", fontsize=12)
            ax.tick_params(colors="white")
            ax.spines["bottom"].set_color("white")
            ax.spines["left"].set_color("white")
            ax.spines["top"].set_visible(False)
            ax.spines["right"].set_visible(False)

            st.pyplot(fig)

            c1, c2, c3 = st.columns(3)

            c1.metric("Stock Price", round(S,2))
            c2.metric("Call Price", round(call_price,2))
            c3.metric("Put Price", round(put_price,2))

            st.metric("Predicted Annual Volatility", round(sigma,4))

        # -----------------------
        # VOLATILITY TAB
        # -----------------------

        with tab2:

            volatility = arch_model(
                np.log(data["Close"]/data["Close"].shift(1)).dropna()*100,
                vol="Garch",
                p=1,
                q=1
            ).fit(disp="off").conditional_volatility

            fig2, ax2 = plt.subplots(figsize=(10, 5))
            fig2.patch.set_facecolor("#0e1117")
            ax2.set_facecolor("#111111")

            ax2.plot(volatility, color="#00FFAA", linewidth=2)

            ax2.set_xlabel("Time", color="white", fontsize=12)
            ax2.set_ylabel("Volatility", color="white", fontsize=12)
            ax2.tick_params(colors="white")
            ax2.spines["bottom"].set_color("white")
            ax2.spines["left"].set_color("white")
            ax2.spines["top"].set_visible(False)
            ax2.spines["right"].set_visible(False)

            st.pyplot(fig2)

        # -----------------------
        # GREEKS TAB
        # -----------------------

        with tab3:

            d1 = (
                np.log(S/strike_price) +
                (risk_free_rate + sigma**2/2)*time_to_maturity
            ) / (sigma*np.sqrt(time_to_maturity))

            d2 = d1 - sigma*np.sqrt(time_to_maturity)

            delta = norm.cdf(d1)

            gamma = norm.pdf(d1)/(S*sigma*np.sqrt(time_to_maturity))

            vega = S*norm.pdf(d1)*np.sqrt(time_to_maturity)

            theta = (
                -(S*norm.pdf(d1)*sigma)/(2*np.sqrt(time_to_maturity))
                - risk_free_rate*strike_price
                * np.exp(-risk_free_rate*time_to_maturity)
                * norm.cdf(d2)
            )

            g1,g2,g3,g4 = st.columns(4)

            g1.metric("Delta",round(delta,4))
            g2.metric("Gamma",round(gamma,4))
            g3.metric("Vega",round(vega,4))
            g4.metric("Theta",round(theta,4))

        # -----------------------
        # PAYOFF TAB (LIVE UPDATE)
        # -----------------------

        with tab4:

            stock_prices = np.linspace(S*0.5, S*1.5, 100)

            call_payoff = np.maximum(stock_prices-strike_price,0)-call_price
            put_payoff = np.maximum(strike_price-stock_prices,0)-put_price

            fig3, ax3 = plt.subplots(figsize=(10, 5))
            fig3.patch.set_facecolor("#0e1117")
            ax3.set_facecolor("#111111")

            ax3.plot(stock_prices, call_payoff, label="Call Payoff", color="#00FFAA", linewidth=2)
            ax3.plot(stock_prices, put_payoff, label="Put Payoff", color="#FF00FF", linewidth=2)

            ax3.axhline(0, color="#666666", linestyle="-", linewidth=1)
            ax3.axvline(strike_price, linestyle="--", color="#00FFAA", linewidth=1)

            ax3.set_xlabel("Stock Price at Expiration", color="white", fontsize=12)
            ax3.set_ylabel("Profit / Loss", color="white", fontsize=12)
            ax3.tick_params(colors="white")
            ax3.spines["bottom"].set_color("white")
            ax3.spines["left"].set_color("white")
            ax3.spines["top"].set_visible(False)
            ax3.spines["right"].set_visible(False)

            legend = ax3.legend()
            for text in legend.get_texts():
                text.set_color("white")
            legend.get_frame().set_facecolor("#111111")
            legend.get_frame().set_edgecolor("white")

            st.pyplot(fig3)

        # -----------------------
        # IMPLIED VOL TAB
        # -----------------------

        with tab5:

            market_option_price = st.number_input(
                "Observed Market Option Price",
                value=10.0
            )

            def implied_volatility(S,K,T,r,market_price):

                sigma_iv=0.2

                for i in range(100):

                    d1=(np.log(S/K)+(r+sigma_iv**2/2)*T)/(sigma_iv*np.sqrt(T))
                    d2=d1-sigma_iv*np.sqrt(T)

                    price=S*norm.cdf(d1)-K*np.exp(-r*T)*norm.cdf(d2)

                    vega=S*np.sqrt(T)*norm.pdf(d1)

                    sigma_iv=sigma_iv-(price-market_price)/vega

                return sigma_iv

            if st.button("Calculate Implied Volatility"):

                iv=implied_volatility(
                    S,
                    strike_price,
                    time_to_maturity,
                    risk_free_rate,
                    market_option_price
                )

                st.write("Implied Volatility:",iv)
        
        # -----------------------
        # MONTE CARLO TAB
        # -----------------------

        with tab6:

            st.markdown("<h2 style='color: #00FFAA;'>🎲 Monte Carlo Simulation Analysis</h2>", unsafe_allow_html=True)
            st.markdown("---")

            n_simulations = st.slider("Number of Simulations", 10, 2000, 300)
            steps = 252  # daily steps for 1 year
            dt = time_to_maturity / steps

            paths = []

            for _ in range(n_simulations // 2):

                prices1 = [S]
                prices2 = [S]

                for _ in range(steps):

                    shock = np.random.normal(0, 1)

                    shock_antithetic = -shock

                    price1 = prices1[-1] * np.exp(
                        (risk_free_rate - 0.5 * sigma**2) * dt
                        + sigma * np.sqrt(dt) * shock
                    )

                    price2 = prices2[-1] * np.exp(
                        (risk_free_rate - 0.5 * sigma**2) * dt
                        + sigma * np.sqrt(dt) * shock_antithetic
                    )

                    prices1.append(price1)
                    prices2.append(price2)

                paths.append(prices1)
                paths.append(prices2)

            if len(paths) < n_simulations:
                paths.append(paths[-1])
            
            final_prices = np.array([path[-1] for path in paths])
            
            mc_prices = []

            for i in range(50, len(final_prices), 50):
                temp_payoffs = np.maximum(final_prices[:i] - strike_price, 0)
                temp_price = np.exp(-risk_free_rate*time_to_maturity) * np.mean(temp_payoffs)
                mc_prices.append(temp_price)

            # -----------------------
            # SIMULATION PATHS SECTION
            # -----------------------

            st.markdown("<h3 style='color: #00FFAA;'>🎯 Simulation Paths</h3>", unsafe_allow_html=True)
            st.markdown("---")

            fig_mc, ax_mc = plt.subplots(figsize=(10, 5))
            fig_mc.patch.set_facecolor("#0e1117")
            ax_mc.set_facecolor("#111111")

            for path in paths:
                ax_mc.plot(path, alpha=0.08, color="#00FFAA")

            ax_mc.set_title("Simulated Future Price Paths", color="white", fontsize=14, pad=20)
            ax_mc.set_xlabel("Time Steps", color="white", fontsize=12)
            ax_mc.set_ylabel("Stock Price", color="white", fontsize=12)
            ax_mc.tick_params(colors="white")
            ax_mc.spines["bottom"].set_color("white")
            ax_mc.spines["left"].set_color("white")
            ax_mc.spines["top"].set_visible(False)
            ax_mc.spines["right"].set_visible(False)

            st.pyplot(fig_mc)
            st.markdown("<br>", unsafe_allow_html=True)

            # -----------------------
            # PRICE DISTRIBUTION SECTION
            # -----------------------

            st.markdown("<h3 style='color: #00FFAA;'>📊 Price Distribution</h3>", unsafe_allow_html=True)
            st.markdown("---")

            fig_hist, ax_hist = plt.subplots(figsize=(10, 5))
            fig_hist.patch.set_facecolor("#0e1117")
            ax_hist.set_facecolor("#111111")
            
            ax_hist.hist(final_prices, bins=30, color="#00FFAA", alpha=0.7, edgecolor="white")

            ax_hist.set_title("Distribution of Final Prices", color="white", fontsize=14, pad=20)
            ax_hist.set_xlabel("Final Price", color="white", fontsize=12)
            ax_hist.set_ylabel("Frequency", color="white", fontsize=12)
            ax_hist.tick_params(colors="white")
            ax_hist.spines["bottom"].set_color("white")
            ax_hist.spines["left"].set_color("white")
            ax_hist.spines["top"].set_visible(False)
            ax_hist.spines["right"].set_visible(False)

            st.pyplot(fig_hist)
            st.markdown("<br>", unsafe_allow_html=True)

            # -----------------------
            # MONTE CARLO OPTION PRICING SECTION
            # -----------------------

            call_payoffs = np.maximum(final_prices - strike_price, 0)
            put_payoffs = np.maximum(strike_price - final_prices, 0)

            mc_call_price = np.exp(-risk_free_rate * time_to_maturity) * np.mean(call_payoffs)
            mc_put_price = np.exp(-risk_free_rate * time_to_maturity) * np.mean(put_payoffs)

            st.markdown("<h3 style='color: #00FFAA;'>💰 Monte Carlo Pricing</h3>", unsafe_allow_html=True)
            st.markdown("---")

            col1, col2 = st.columns(2)
            col1.metric("MC Call Price", round(mc_call_price, 2))
            col2.metric("MC Put Price", round(mc_put_price, 2))
            st.markdown("<br>", unsafe_allow_html=True)

            # -----------------------
            # CONFIDENCE INTERVAL SECTION
            # -----------------------

            std_error = np.std(call_payoffs) / np.sqrt(len(final_prices))

            ci_lower = mc_call_price - 1.96 * std_error
            ci_upper = mc_call_price + 1.96 * std_error

            st.markdown("<h3 style='color: #00FFAA;'>📈 Confidence Interval</h3>", unsafe_allow_html=True)
            st.markdown("---")
            st.write(f"**Call Price Range (95%): [{ci_lower:.2f}, {ci_upper:.2f}]**")
            st.markdown("<br>", unsafe_allow_html=True)

            # -----------------------
            # MODEL COMPARISON SECTION
            # -----------------------

            st.markdown("<h3 style='color: #00FFAA;'>⚖️ Model Comparison</h3>", unsafe_allow_html=True)
            st.markdown("---")

            col3, col4 = st.columns(2)
            col3.metric("Call Price Difference", round(mc_call_price - call_price, 4))
            col4.metric("Put Price Difference", round(mc_put_price - put_price, 4))
            st.markdown("<br>", unsafe_allow_html=True)

            # -----------------------
            # CONVERGENCE ANALYSIS SECTION
            # -----------------------

            st.markdown("<h3 style='color: #00FFAA;'>🔄 Convergence Analysis</h3>", unsafe_allow_html=True)
            st.markdown("---")

            fig_conv, ax_conv = plt.subplots(figsize=(10, 5))
            fig_conv.patch.set_facecolor("#0e1117")
            ax_conv.set_facecolor("#111111")
            
            ax_conv.plot(range(50, len(final_prices), 50), mc_prices, color="#00FFAA", linewidth=2)

            ax_conv.set_title("Monte Carlo Convergence", color="white", fontsize=14, pad=20)
            ax_conv.set_xlabel("Number of Simulations", color="white", fontsize=12)
            ax_conv.set_ylabel("Option Price", color="white", fontsize=12)
            ax_conv.tick_params(colors="white")
            ax_conv.spines["bottom"].set_color("white")
            ax_conv.spines["left"].set_color("white")
            ax_conv.spines["top"].set_visible(False)
            ax_conv.spines["right"].set_visible(False)

            st.pyplot(fig_conv)
            st.markdown("<br>", unsafe_allow_html=True)

            # -----------------------
            # INSIGHTS / INTERPRETATION SECTION
            # -----------------------

            st.markdown("<h3 style='color: #00FFAA;'>🧠 Insights & Interpretation</h3>", unsafe_allow_html=True)
            st.markdown("---")

            prob_above_strike = np.mean(final_prices > strike_price)

            # Determine insight message
            if prob_above_strike > 0.65:
                insight_msg = "💡 High probability of profit (Call option favorable)"
                insight_color = "#00FFAA"
            elif prob_above_strike > 0.45:
                insight_msg = "⚠️ Moderate probability (Risk involved)"
                insight_color = "#FFD700"
            else:
                insight_msg = "⛔ Low probability of profit"
                insight_color = "#FF6B6B"

            # Styled insight box
            st.markdown(f"""
            <div style='background-color: #1c1f26; padding: 20px; border-radius: 10px; border-left: 4px solid {insight_color};'>
                <p style='font-size: 16px; color: white; margin: 0;'>{insight_msg}</p>
            </div>
            """, unsafe_allow_html=True)
            st.markdown("<br>", unsafe_allow_html=True)

            # Final Metrics
            col5, col6 = st.columns(2)
            col5.metric("Average Final Price", round(np.mean(final_prices), 2))
            col6.metric("Probability Price > Strike", f"{round(prob_above_strike * 100, 1)}%")

# -----------------------
# VOLATILITY COMPARISON PAGE
# -----------------------

if selected == "Volatility Comparison":

    st.title("📊 Volatility Comparison Across Stocks")

    compare_tickers=st.text_input(
        "Enter tickers separated by comma",
        "TSLA,AAPL,MSFT"
    )

    if st.button("Compare Volatility"):

        tickers=[t.strip() for t in compare_tickers.split(",")]

        vol_dict={}

        for t in tickers:

            data=yf.download(t,start="2020-01-01")

            if not data.empty:

                returns=np.log(data["Close"]/data["Close"].shift(1)).dropna()

                model=arch_model(returns*100,vol="Garch",p=1,q=1)
                res=model.fit(disp="off")

                forecast=res.forecast(horizon=1)

                vol=np.sqrt(forecast.variance.values[-1,:][0])/100
                vol=vol*np.sqrt(252)

                vol_dict[t]=vol

        st.write("Annual Volatility Estimates")
        st.write(vol_dict)