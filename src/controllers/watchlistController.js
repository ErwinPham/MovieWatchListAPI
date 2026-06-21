const { prisma } = require('../config/db.js');

const addToWatchlist = async (req, res) => {
    const { movieId, status, rating, notes } = req.body;

    // Check if movie exists?
    const movie = await prisma.movie.findUnique({
        where: {
            id: movieId,
        }
    });

    if (!movie) {
        return res.status(404).json({ err: "Movie not found" });
    }

    //Check xem đã đưa vào watchlist trước đó chưa
    const addedMovie = await prisma.watchlistItem.findUnique({
        where: {
            userId_movieId: {
                userId: req.user.id, //req.user được gắn vào ở middleware 
                movieId: movieId,
            }
        }
    });

    if (addedMovie) {
        return res.status(400).json({ err: "Movie already added" });
    }

    //Create watchlist 
    const watchlistItem = await prisma.watchlistItem.create({
        data: {
            userId: req.user.id,
            movieId,
            status: status || "PLANNED",
            rating,
            notes,
        }
    });

    res.status(201).json({
        status: "success",
        data: {
            watchlistItem,
        }
    });
};

const updateWatchlist = async (req, res) => {
    const { status, rating, notes } = req.body;

    // check watchlist exists?
    const watchlistItem = await prisma.watchlistItem.findUnique({
        where: {
            id: req.params.id,
        }
    });

    if (!watchlistItem) {
        return res.status(404).json({ error: "Watchlist item not found" });
    }

    // Ensure only owner can update
    if (watchlistItem.userId !== req.user.id) {
        return res.status(403).json({
            error: "Not allowed to update this watchlist item"
        });
    }

    //Build update
    const updateData = {};
    if (status !== undefined) updateData.status = status.toUpperCase();
    if (rating !== undefined) updateData.rating = rating;
    if (notes !== undefined) updateData.notes = notes;

    const updatedItem = await prisma.watchlistItem.update({
        where: {
            id: req.params.id,
        },
        data: updateData,
    });

    res.status(200).json({
        status: "success",
        data: {
            watchlistItem: updatedItem,
        }
    });
};

const removeWatchlist = async (req, res) => {

    // check watchlist exists?
    const watchlistItem = await prisma.watchlistItem.findUnique({
        where: {
            id: req.params.id,
        }
    });

    if (!watchlistItem) {
        return res.status(404).json({ error: "Watchlist item not found" });
    }


    // Ensure only owner can delete
    if (watchlistItem.userId !== req.user.id) {
        return res.status(403).json({
            error: "Not allowed to delete this watchlist item"
        });
    }

    //delete item
    const deleteWatchlistItem = await prisma.watchlistItem.delete({
        where: {
            id: req.params.id,
        }
    });

    res.status(200).json({
        status: "success",
        message: "Movie removed from watchlist",
    });
};

module.exports = {
    addToWatchlist,
    updateWatchlist,
    removeWatchlist
};