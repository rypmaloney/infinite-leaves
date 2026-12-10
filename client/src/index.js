import React from 'react';
import { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import Footer from './components/Footer';
import About from './components/About';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { socket } from './socket';

const appHeight = () => {
    const doc = document.documentElement;
    doc.style.setProperty('--app-height', `${window.innerHeight}px`);
};

window.addEventListener('resize', appHeight);

const InfinteLeaves = () => {
    // No placeholder image: the first thing a visitor sees is the real stanza, all at once.
    const [imageUrl, setImageUrl] = useState(null);
    const [ready, setReady] = useState(false);
    const latestUrl = useRef(null);
    const [nextImageUrls, setNextImageUrls] = useState('');
    const [prevStanzas, setPrevStanzas] = useState([]);
    const [currentStanza, setCurrentStanza] = useState({});
    const [nextStanzas, setNextStanzas] = useState([]);
    const [socketSize, setSocketSize] = useState(1);

    const [intervalDuration, setIntervalDuration] = useState(0);
    const [intervalStartTime, setIntervalStartTime] = useState(0);

    const readyRef = useRef(false);

    // Load the stanza's image first, then show the image, background and text together,
    // so nothing swaps in late. Ticks after the first are usually preloaded already.
    // On the first load, a slow image doesn't hold the page blank for more than 1.5s:
    // the text shows and the image fades into its box when it arrives.
    const setPage = (data) => {
        const url = data['+0'].url;
        latestUrl.current = url;
        let timer = null;
        const show = () => {
            clearTimeout(timer);
            if (latestUrl.current === url) applyPage(data);
        };
        if (!readyRef.current) timer = setTimeout(show, 1500);
        const img = new Image();
        img.onload = show;
        img.onerror = show;
        img.src = url;
    };

    const applyPage = (data) => {
        setImageUrl(data['+0'].url);
        readyRef.current = true;
        setReady(true);
        setCurrentStanza(data['+0']);
        setPrevStanzas(filterKeys(data, '-'));
        setNextStanzas(filterKeys(data, '+'));

        setIntervalStartTime(JSON.parse(data['start']));
        setIntervalDuration(JSON.parse(data['interval']));
        setSocketSize(JSON.parse(data['size']));
        setNextImageUrls(data['+1'].url);

        appHeight();
    };

    const setStartingState = async () => {
        try {
            const dataUrl = '/data/log.json';
            const response = await fetch(dataUrl, {
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
            });
            const data = await response.json();
            setPage(data);
        } catch (error) {
            console.error(error);
        }
    };

    function filterKeys(obj, filter) {
        let filteredArr = [];
        for (const [key, value] of Object.entries(obj)) {
            if (filter === '+' && Number(key) > 0) {
                filteredArr.push(value);
            } else if (filter === '-' && Number(key) < 0) {
                filteredArr.push(value);
            }
        }
        return filteredArr;
    }
    // One listener for the life of the page. (In the component body, every render added another,
    // so each tick ran setPage once per render so far.)
    useEffect(() => {
        const onUpdate = (data) => setPage(data);
        socket.on('updateStanzas', onUpdate);
        return () => socket.off('updateStanzas', onUpdate);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        setStartingState();
    }, []);

    useEffect(() => {
        for (const url of nextImageUrls) {
            let img = new Image();
            img.src = url;
        }
    }, [imageUrl]);

    return (
        <Router>
            <div
                className='App min-h-screen  bg-center bg-cover text-stone-300'
                style={{ backgroundImage: imageUrl ? `url(${imageUrl})` : 'none' }}
            >
                <div
                    className={`relative min-h-screen App bg-zinc-800 bg-opacity-80 backdrop-blur-md transition-opacity duration-700 ${
                        ready ? 'opacity-100' : 'opacity-0'
                    }`}
                >
                    <Routes>
                        <Route
                            path='/'
                            element={
                                <App
                                    imageUrl={imageUrl}
                                    setImageUrl={setImageUrl}
                                    currentStanza={currentStanza}
                                    prevStanzas={prevStanzas}
                                    nextStanzas={nextStanzas}
                                />
                            }
                        />
                        <Route path='/about' element={<About />} />
                    </Routes>
                    <Footer
                        socketSize={socketSize}
                        stanza={currentStanza}
                        intervalDuration={intervalDuration}
                        intervalStartTime={intervalStartTime}
                    />
                </div>
            </div>
        </Router>
    );
};
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <InfinteLeaves />
    </React.StrictMode>
);
