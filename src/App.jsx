import React from 'react'
import headerImg from "./assets/header.jpg";
import HabitAnalyticsDashboard from './componets/HabitAnalyticsDashboard.jsx';

const App = () => {
  return (
   <div className="mains">
     <div className='main'>
      <img src={headerImg} alt="Header" style={{height: '35vh', width:'100%', objectFit: "cover"}}/>
    </div>
    <HabitAnalyticsDashboard />
    
   </div>
  )
}

export default App