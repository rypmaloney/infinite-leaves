import React, { useState, useEffect } from 'react';
import '../App.css';

const PoemMeta = (props) => {
    const { stanza, imageUrl } = props;
    const [caption, setCaption] = useState('');
    const [book, setBook] = useState('');
    const [poem, setPoem] = useState('');
    const [showCaption, setShowCaption] = useState(false);
    // Fades the first image in once it has loaded; later images are preloaded and swap at once.
    const [firstLoaded, setFirstLoaded] = useState(false);

    useEffect(() => {
        if (stanza) {
            setCaption(stanza.caption);
            setPoem(stanza.poem);
            setBook(stanza.book);
        }
    }, [stanza]);

    return (
        <div className='flex flex-col md:w-1/2'>
            <div className='md:fixed md:top-0 md:left-0  pt-10 md:p-16'>
                <h2 className='text-stone-400'>
                    <em>{book}</em>
                </h2>
                <h3 className='text-xl'>
                    <strong>{poem} </strong>
                    <span className='text-xs'> ({stanza.order})</span>
                </h3>
            </div>
            <figure className='m-auto p-4 w-full max-w-sm md:max-w-none md:w-auto'>
                {/* The box keeps its size before the image arrives, so nothing below it jumps. */}
                <div className='aspect-square w-full md:h-96 md:w-96'>
                    {imageUrl && (
                        <img
                            className={`h-full w-full object-cover transition-opacity duration-500 ${
                                firstLoaded ? 'opacity-100' : 'opacity-0'
                            }`}
                            ref={(el) => {
                                if (el && el.complete && !firstLoaded) setFirstLoaded(true);
                            }}
                            onLoad={() => setFirstLoaded(true)}
                            src={imageUrl}
                            alt={caption}
                            title={caption}
                            width='325'
                            height='325'
                        />
                    )}
                </div>
                {caption && (
                    <figcaption className='pt-2 text-sm text-stone-400 md:w-96'>
                        <button
                            type='button'
                            className='underline underline-offset-2 hover:text-stone-200'
                            aria-expanded={showCaption}
                            onClick={() => setShowCaption(!showCaption)}
                        >
                            {showCaption ? 'Hide caption' : 'Show caption'}
                        </button>
                        {showCaption && <p className='pt-1'>{caption}</p>}
                    </figcaption>
                )}
            </figure>
        </div>
    );
};

export default PoemMeta;
