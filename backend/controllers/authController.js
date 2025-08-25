export const register = (req, res) => {
    const { username, email, password } = req.body;
    // DB ga yozish (Mongo yoki MySQL)
    res.json({ message: "User registered", user: { username, email } });
  };
  
  export const login = (req, res) => {
    const { email, password } = req.body;
    // DB dan tekshirish
    res.json({ message: "User logged in", token: "fake-jwt-token" });
  };
  