import React, { useState, useEffect } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { getAllDiscounts } from "./actions/discountActions";
import { getAllProducts } from "./actions/productActions";
import { getAllUsers } from "./actions/userActions";
import "./Chatbot.css";

function Chatbot() {
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isTraining, setIsTraining] = useState(false);

  const dispatch = useDispatch();

  const discountList = useSelector((state) => state.discountListAll);
  const productList = useSelector((state) => state.productListAll);
  const userList = useSelector((state) => state.userListAll);

  const { discounts } = discountList;
  const { products } = productList;
  const { users } = userList;

  useEffect(() => {
    dispatch(getAllDiscounts());
    dispatch(getAllProducts());
    dispatch(getAllUsers());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!message.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    const userText = message;
    const newMessage = { sender: "user", text: userText };
    setChatHistory((prevHistory) => [...prevHistory, newMessage]);
    setMessage("");

    try {
      const response = await axios.post("/api/chat", {
        message: userText,
      });

      const botMessage = {
        sender: "bot",
        text: response.data.answer || "Bot không có câu trả lời cho câu hỏi này.",
      };
      setChatHistory((prevHistory) => [...prevHistory, botMessage]);
    } catch (error) {
      setError("Có lỗi xảy ra khi gửi yêu cầu.");
    } finally {
      setIsLoading(false);
    }
  };

  // Xử lý Enter để gửi, Shift + Enter để xuống dòng
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleTrainBot = async () => {
    setIsTraining(true);
    setError(null);
    try {
      await axios.post("/api/train");
      alert("Chatbot đã được huấn luyện thành công!");
    } catch (error) {
      setError("Có lỗi xảy ra khi huấn luyện chatbot.");
    } finally {
      setIsTraining(false);
    }
  };

  return (
    <div className="app-container">
      <div className="chat-box">
        <h1>Chatbot</h1>

        <button
          onClick={handleTrainBot}
          disabled={isTraining}
          className="train-button"
        >
          {isTraining ? "Đang huấn luyện..." : "Huấn luyện lại bot"}
        </button>

        <div className="chat-history">
          {chatHistory.map((msg, index) => (
            <div key={index} className={`message ${msg.sender}`}>
              {msg.text}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="input-container">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Nhập câu hỏi của bạn..."
            className="input-field"
            rows={1}
          />
          <button type="submit" className="submit-button" disabled={isLoading}>
            {isLoading ? "Đang gửi..." : "Gửi"}
          </button>
        </form>

        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
}

export default Chatbot;