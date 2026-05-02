// import React from 'react';
import '../UI/Skeleton.css';

const Skeleton = ({ type, count = 1 }) => {
    // Array to handle multiple skeleton lines if 'count' is provided
    const skeletonItems = Array.from({ length: count });

    return (
        <>
            {skeletonItems.map((_, index) => (
                <div
                    key={index}
                    className={`skeleton-base skeleton-${type}`}
                >
                    {/* The shimmering effect is handled via CSS ::after */}
                </div>
            ))}
        </>
    );
};

export default Skeleton;