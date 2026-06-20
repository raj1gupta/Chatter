import Sidebar from "../components/Sidebar";
import ChatContainer from "../components/ChatContainer";
import useListenMessages from "../hooks/useListenMessages";

const Home = () => {
    useListenMessages();
    return (
        <div className="app-container">
            <Sidebar />
            <ChatContainer />
        </div>
    );
};

export default Home;
