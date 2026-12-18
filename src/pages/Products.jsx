import { useEffect, useState } from "react";
import axios from "axios";


function Products() {
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        axios
            .get("http://localhost:5000/api/products")
            .then((res) => {
                setProducts(res.data.data);
            })
            .catch((err) => {
                console.log(err);
            });
    }, []);

    const filteredProducts = products.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase())
    );

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) return;

        try {
            await axios.delete(
                `http://localhost:5000/api/products/${id}`
            );

            setProducts(
                products.filter((product) => product._id !== id)
            );

            alert("Product deleted successfully!");
        } catch (error) {
            console.error(error);
            alert("Failed to delete product");
        }
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                background: "#f4f6f9",
                padding: "40px",
            }}
        >
            <h1
                style={{
                    textAlign: "center",
                    fontSize: "42px",
                    fontWeight: "bold",
                    color: "#222",
                    marginBottom: "10px",
                }}
            >
                Product Management
            </h1>

            <p
                style={{
                    textAlign: "center",
                    color: "#666",
                    marginBottom: "30px",
                }}
            >
                Manage all your products in one place
            </p>

            <div
                style={{
                    width: "650px",
                    maxWidth: "90%",
                    margin: "30px auto",
                    backgroundColor: "#333",
                    border: "1px solid #555",
                    borderRadius: "10px",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 18px",
                    height: "50px",
                    boxSizing: "border-box",
                }}
            >
                <span
                    style={{
                        fontSize: "20px",
                        marginRight: "10px",
                        flexShrink: 0,
                    }}
                >
                    🔍
                </span>

                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        flex: 1,
                        height: "100%",
                        background: "transparent",
                        border: "none",
                        outline: "none",
                        color: "#fff",
                        fontSize: "16px",
                    }}
                />
            </div>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(auto-fit, minmax(320px, 1fr))",
                    gap: "25px",
                }}
            >
                {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                        <div
                            key={product._id}
                            style={{
                                background: "#fff",
                                borderRadius: "18px",
                                overflow: "hidden",
                                boxShadow:
                                    "0 8px 20px rgba(0,0,0,0.12)",
                                transition: "all 0.3s ease",
                            }}
                        >
                            <img
                                src={`http://localhost:5000/uploads/${product.image}`}
                                alt={product.name}
                                style={{
                                    width: "100%",
                                    height: "250px",
                                    objectFit: "cover",
                                }}
                                onError={(e) => {
                                    e.target.src =
                                        "https://via.placeholder.com/400x250?text=No+Image";
                                }}
                            />

                            <div style={{ padding: "20px" }}>
                                <h2
                                    style={{
                                        fontSize: "24px",
                                        fontWeight: "700",
                                        color: "#222",
                                        marginBottom: "10px",
                                    }}
                                >
                                    {product.name}
                                </h2>

                                <p
                                    style={{
                                        color: "#666",
                                        marginBottom: "12px",
                                    }}
                                >
                                    {product.description}
                                </p>

                                <h3
                                    style={{
                                        color: "#16a34a",
                                        fontSize: "28px",
                                        marginBottom: "12px",
                                    }}
                                >
                                    ₹{product.price}
                                </h3>

                                <p style={{ marginBottom: "5px" }}>
                                    <strong>Category:</strong>{" "}
                                    {product.category}
                                </p>

                                <p>
                                    <strong>Stock:</strong>{" "}
                                    {product.stock}
                                </p>

                                <div
                                    style={{
                                        display: "flex",
                                        gap: "10px",
                                        marginTop: "20px",
                                    }}
                                >
                                    <button
                                        style={{
                                            flex: 1,
                                            padding: "12px",
                                            border: "none",
                                            borderRadius: "8px",
                                            background: "#2563eb",
                                            color: "#fff",
                                            fontSize: "15px",
                                            cursor: "pointer",
                                        }}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(product._id)}
                                        style={{
                                            flex: 1,
                                            padding: "12px",
                                            border: "none",
                                            borderRadius: "8px",
                                            background: "#dc2626",
                                            color: "#fff",
                                            fontSize: "15px",
                                            cursor: "pointer",
                                        }}
                                    >
                                        Delete
                                    </button>

                                    <button
                                        onClick={() => setSelectedProduct(product)}
                                        style={{
                                            flex: 1,
                                            padding: "10px",
                                            backgroundColor: "#28a745",
                                            color: "#fff",
                                            border: "none",
                                            borderRadius: "8px",
                                            cursor: "pointer",
                                        }}
                                    >
                                        View
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <h2
                        style={{
                            textAlign: "center",
                            color: "#666",
                            gridColumn: "1 / -1",
                        }}
                    >
                        No products found 😔
                    </h2>
                )}
            </div>

            {selectedProduct && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        backgroundColor: "rgba(0,0,0,0.6)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 1000,
                    }}
                >
                    <div
                        style={{
                            background: "#fff",
                            padding: "25px",
                            borderRadius: "15px",
                            width: "400px",
                            textAlign: "center",
                        }}
                    >
                        <img
                            src={`http://localhost:5000/uploads/${selectedProduct.image}`}
                            alt={selectedProduct.name}
                            style={{
                                width: "100%",
                                height: "250px",
                                objectFit: "cover",
                                borderRadius: "10px",
                            }}
                        />

                        <h2>{selectedProduct.name}</h2>

                        <p>{selectedProduct.description}</p>

                        <h3 style={{ color: "green" }}>
                            ₹{selectedProduct.price}
                        </h3>

                        <p>
                            <strong>Category:</strong>{" "}
                            {selectedProduct.category}
                        </p>

                        <p>
                            <strong>Stock:</strong>{" "}
                            {selectedProduct.stock}
                        </p>

                        <button
                            onClick={() => setSelectedProduct(null)}
                            style={{
                                marginTop: "15px",
                                padding: "10px 20px",
                                background: "#dc3545",
                                color: "#fff",
                                border: "none",
                                borderRadius: "8px",
                                cursor: "pointer",
                            }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Products;