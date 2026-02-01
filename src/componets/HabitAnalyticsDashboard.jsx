import React, { useState, useEffect } from 'react';

const initialHabits = [
  { id: 'meal', icon: '🍴', name: 'Meal' },
  { id: 'meditation', icon: '🧘', name: 'Meditation' },
  { id: 'water', icon: '💧', name: 'Water' },
  { id: 'exercise', icon: '🏋️', name: 'Exercise' },
  { id: 'reading', icon: '📖', name: 'Reading' },
  { id: 'journal', icon: '✍️', name: 'Journal' },
];

const lightTheme = {
  bg: '#f8f7f5',
  text: '#333',
  border: '#ddd',
  progressEmpty: '#ccc',
  progressFill: '#4caf50',
  cardBg: '#fff',
  hoverBg: '#eee',
  accent: '#007bff',
};

const darkTheme = {
  bg: '#1e1e1e',
  text: '#ddd',
  border: '#444',
  progressEmpty: '#666',
  progressFill: '#66bb6a',
  cardBg: '#333',
  hoverBg: '#444',
  accent: '#0d6efd',
};

const App = () => {
  const [theme, setTheme] = useState('light');
  const [data, setData] = useState({});
  const [habits, setHabits] = useState(initialHabits);
  const [view, setView] = useState('weekly');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [showHabitManager, setShowHabitManager] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitIcon, setNewHabitIcon] = useState('⭐');

  useEffect(() => {
    const savedData = localStorage.getItem('habitData');
    if (savedData) {
      try {
        setData(JSON.parse(savedData));
      } catch (e) {
        console.error('Corrupted data, resetting.');
        localStorage.removeItem('habitData');
      }
    }
    const savedHabits = localStorage.getItem('habits');
    if (savedHabits) {
      try {
        setHabits(JSON.parse(savedHabits));
      } catch (e) {
        console.error('Corrupted habits, resetting.');
        localStorage.removeItem('habits');
      }
    }
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
    localStorage.setItem('habitData', JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('theme', theme);
  }, [theme]);

  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const getDayData = (date) => data[date] || { habits: {}, note: '' };

  const updateHabit = (date, habitId, checked) => {
    const day = getDayData(date);
    const newHabits = { ...day.habits, [habitId]: checked };
    setData({ ...data, [date]: { ...day, habits: newHabits } });
  };

  const updateNote = (date, note) => {
    const day = getDayData(date);
    setData({ ...data, [date]: { ...day, note } });
  };

  const calculateProgress = (date) => {
    const day = getDayData(date);
    const count = habits.reduce((sum, h) => sum + (day.habits[h.id] ? 1 : 0), 0);
    return Math.round((count / habits.length) * 100);
  };

  const getAverages = (dates) => {
    const totals = Array(habits.length).fill(0);
    let progressSum = 0;

    dates.forEach((date) => {
      const day = getDayData(date);
      habits.forEach((h, i) => {
        if (day.habits[h.id]) totals[i]++;
      });
      progressSum += calculateProgress(date);
    });

    const avgProgress = dates.length > 0 ? Math.round(progressSum / dates.length) : 0;
    const avgHabits = totals.map((t) => dates.length > 0 ? Math.round((t / dates.length) * 100) : 0);
    return [avgProgress, ...avgHabits];
  };

  const getWeekDates = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const start = new Date(today);
    start.setDate(start.getDate() - dayOfWeek);
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const getMonthDates = (year, month) => {
    const dates = [];
    const d = new Date(year, month, 1);
    while (d.getMonth() === month) {
      dates.push(d.toISOString().split('T')[0]);
      d.setDate(d.getDate() + 1);
    }
    return dates;
  };

  const getAllDates = () => Object.keys(data).sort();

  const fillMissingDates = (sortedDates) => {
    if (sortedDates.length === 0) return [];
    const startDate = new Date(sortedDates[0]);
    const endDate = new Date(sortedDates[sortedDates.length - 1]);
    const allDates = [];
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      allDates.push(d.toISOString().split('T')[0]);
    }
    return allDates;
  };

  const calculateStreaks = (habitId) => {
    const sortedDates = getAllDates();
    const allDates = fillMissingDates(sortedDates);
    let currentStreak = 0;
    let bestStreak = 0;
    let inStreak = false;
    for (let i = allDates.length - 1; i >= 0; i--) {
      const day = getDayData(allDates[i]);
      if (day.habits[habitId]) {
        currentStreak++;
        inStreak = true;
      } else {
        if (inStreak) {
          bestStreak = Math.max(bestStreak, currentStreak);
          currentStreak = 0;
          inStreak = false;
        }
      }
    }
    bestStreak = Math.max(bestStreak, currentStreak);
    return { current: currentStreak, best: bestStreak };
  };

  const calculateOverallCompletion = () => {
    const sortedDates = getAllDates();
    const allDates = fillMissingDates(sortedDates);
    let totalChecked = 0;
    allDates.forEach((date) => {
      const day = getDayData(date);
      habits.forEach((h) => {
        if (day.habits[h.id]) totalChecked++;
      });
    });
    const totalPossible = allDates.length * habits.length;
    return totalPossible > 0 ? Math.round((totalChecked / totalPossible) * 100) : 0;
  };

  const calculateConsistency = () => {
    const sortedDates = getAllDates();
    const allDates = fillMissingDates(sortedDates);
    const consistentDays = allDates.filter((date) => calculateProgress(date) >= 70).length;
    return allDates.length > 0 ? Math.round((consistentDays / allDates.length) * 100) : 0;
  };

  const getHabitAverages = () => {
    const sortedDates = getAllDates();
    const allDates = fillMissingDates(sortedDates);
    const totals = Array(habits.length).fill(0);
    allDates.forEach((date) => {
      const day = getDayData(date);
      habits.forEach((h, i) => {
        if (day.habits[h.id]) totals[i]++;
      });
    });
    return habits.map((h, i) => ({
      ...h,
      avg: allDates.length > 0 ? Math.round((totals[i] / allDates.length) * 100) : 0,
    }));
  };

  const getTopBottomHabits = () => {
    const habitAvgs = getHabitAverages().sort((a, b) => b.avg - a.avg);
    return {
      top: habitAvgs.slice(0, 3),
      bottom: habitAvgs.slice(-3).reverse(),
    };
  };

  const addHabit = () => {
    if (newHabitName) {
      const id = newHabitName.toLowerCase().replace(/\s/g, '-');
      setHabits([...habits, { id, icon: newHabitIcon, name: newHabitName }]);
      setNewHabitName('');
      setNewHabitIcon('⭐');
    }
  };

  const removeHabit = (id) => {
    setHabits(habits.filter((h) => h.id !== id));
    // Clean data
    const newData = { ...data };
    Object.keys(newData).forEach((date) => {
      delete newData[date].habits[id];
    });
    setData(newData);
  };

  const exportData = () => {
    const sortedDates = getAllDates();
    const csv = ['Date,Progress,' + habits.map((h) => h.name).join(',') + ',Note'];
    sortedDates.forEach((date) => {
      const day = getDayData(date);
      const row = [
        date,
        calculateProgress(date),
        ...habits.map((h) => day.habits[h.id] ? '1' : '0'),
        day.note.replace(/,/g, ';'), // Escape commas
      ];
      csv.push(row.join(','));
    });
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'habits.csv';
    a.click();
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const lines = ev.target.result.split('\n');
        const headers = lines[0].split(',');
        const habitNames = headers.slice(2, -1);
        const newHabits = habitNames.map((name, i) => ({
          id: name.toLowerCase().replace(/\s/g, '-'),
          icon: '⭐', // Default icon
          name,
        }));
        setHabits(newHabits);
        const newData = {};
        lines.slice(1).forEach((line) => {
          if (!line) return;
          const cols = line.split(',');
          const date = cols[0];
          const habitsData = {};
          newHabits.forEach((h, i) => {
            habitsData[h.id] = cols[2 + i] === '1';
          });
          newData[date] = { habits: habitsData, note: cols[cols.length - 1].replace(/;/g, ',') };
        });
        setData(newData);
      };
      reader.readAsText(file);
    }
  };

  const ProgressBar = ({ progress, style = {} }) => {
    return (
      <div style={{ display: 'flex', alignItems: 'center', transition: 'all 0.3s ease', ...style }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: progress >= (i + 1) * 10 ? currentTheme.progressFill : currentTheme.progressEmpty,
              marginRight: 4,
              transition: 'background 0.3s ease',
            }}
          />
        ))}
        <span style={{ marginLeft: 12, fontSize: 14, color: currentTheme.text }}>{progress}%</span>
      </div>
    );
  };

  const Checkbox = ({ checked, onChange }) => (
    <div
      style={{
        width: 24,
        height: 24,
        border: `2px solid ${currentTheme.border}`,
        borderRadius: 4,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'background 0.2s, border 0.2s',
        background: checked ? currentTheme.progressFill : 'transparent',
      }}
      onClick={onChange}
    >
      {checked && <span style={{ color: '#fff', fontSize: 16 }}>✓</span>}
    </div>
  );

  const TableHeader = () => (
    <div style={{ display: 'flex', minWidth: 800, background: currentTheme.hoverBg, borderRadius: '8px 8px 0 0' }}>
      <div style={{ width: 180, fontWeight: 'bold', padding: 12, fontSize: 16 }}>Date</div>
      <div style={{ width: 250, fontWeight: 'bold', padding: 12, fontSize: 16 }}>Progress</div>
      {habits.map((h) => (
        <div key={h.id} style={{ width: 60, textAlign: 'center', padding: 12 }}>
          <span title={h.name} style={{ fontSize: 20 }}>{h.icon}</span>
        </div>
      ))}
      <div style={{ flex: 1, fontWeight: 'bold', padding: 12, fontSize: 16 }}>Notes</div>
    </div>
  );

  const TableRow = ({ date, isAverage = false, averages }) => {
    const day = getDayData(date);
    const progress = calculateProgress(date);
    const formattedDate = new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    return (
      <div
        style={{
          display: 'flex',
          borderTop: `1px solid ${currentTheme.border}`,
          minWidth: 800,
          background: currentTheme.cardBg,
          transition: 'background 0.2s',
          ':hover': { background: currentTheme.hoverBg },
        }}
      >
        <div style={{ width: 180, padding: 12, fontSize: 14 }}>{isAverage ? 'AVERAGE' : formattedDate}</div>
        <div style={{ width: 250, padding: 12 }}>
          <ProgressBar progress={isAverage ? averages[0] : progress} />
        </div>
        {habits.map((h, i) => (
          <div key={h.id} style={{ width: 60, textAlign: 'center', padding: 12 }}>
            {isAverage ? (
              <span style={{ fontSize: 14 }}>{averages[i + 1]}%</span>
            ) : (
              <Checkbox
                checked={!!day.habits[h.id]}
                onChange={() => updateHabit(date, h.id, !day.habits[h.id])}
              />
            )}
          </div>
        ))}
        <div style={{ flex: 1, padding: 12 }}>
          {isAverage ? null : (
            <input
              type="text"
              value={day.note}
              onChange={(e) => updateNote(date, e.target.value)}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                color: currentTheme.text,
                fontSize: 14,
                outline: 'none',
              }}
              placeholder="Add note..."
            />
          )}
        </div>
      </div>
    );
  };

  const WeeklyTable = () => {
    const dates = getWeekDates();
    const averages = getAverages(dates);

    return (
      <div style={{ overflowX: 'auto', borderRadius: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <TableHeader />
        {dates.map((date) => <TableRow key={date} date={date} />)}
        <TableRow isAverage date={null} averages={averages} />
      </div>
    );
  };

  const MonthlyTable = () => {
    const dates = getMonthDates(selectedYear, selectedMonth);
    const averages = getAverages(dates);
    const monthName = new Date(selectedYear, selectedMonth).toLocaleString('default', { month: 'long' });

    const prevMonth = () => {
      const newMonth = selectedMonth - 1;
      if (newMonth < 0) {
        setSelectedMonth(11);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(newMonth);
      }
    };

    const nextMonth = () => {
      const newMonth = selectedMonth + 1;
      if (newMonth > 11) {
        setSelectedMonth(0);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(newMonth);
      }
    };

    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <button onClick={prevMonth} style={buttonStyle}>← Previous</button>
          <h3 style={{ margin: 0 }}>{monthName} {selectedYear}</h3>
          <button onClick={nextMonth} style={buttonStyle}>Next →</button>
        </div>
        <div style={{ overflowX: 'auto', borderRadius: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <TableHeader />
          {dates.map((date) => <TableRow key={date} date={date} />)}
          <TableRow isAverage date={null} averages={averages} />
        </div>
      </div>
    );
  };

  const MonthlyOverview = () => {
    const years = [...new Set(getAllDates().map((d) => new Date(d).getFullYear()))];
    const currentYear = years.length > 0 ? years[years.length - 1] : new Date().getFullYear();
    const months = Array.from({ length: 12 }, (_, m) => m);

    const calculateMonthProgress = (year, month) => {
      const dates = getMonthDates(year, month);
      let sum = 0;
      dates.forEach((date) => {
        sum += calculateProgress(date);
      });
      return dates.length > 0 ? Math.round(sum / dates.length) : 0;
    };

    return (
      <div>
        {years.map((year) => (
          <div key={year}>
            <h2>{year}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
              {months.map((month) => {
                const progress = calculateMonthProgress(year, month);
                const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });
                return (
                  <div
                    key={month}
                    style={{
                      padding: 20,
                      background: currentTheme.cardBg,
                      borderRadius: 8,
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'transform 0.2s',
                    }}
                    onClick={() => {
                      setSelectedYear(year);
                      setSelectedMonth(month);
                      setView('monthly');
                    }}
                  >
                    <h4 style={{ color: currentTheme.text, marginBottom: 8 }}>{monthName}</h4>
                    <ProgressBar progress={progress} style={{ justifyContent: 'center' }} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const AnalyticsDashboard = () => {
    const overall = calculateOverallCompletion();
    const consistency = calculateConsistency();
    const { top, bottom } = getTopBottomHabits();

    const Heatmap = ({ year, month }) => {
      const dates = getMonthDates(year, month);
      const firstDay = new Date(year, month, 1).getDay();
      const weeks = Math.ceil((dates.length + firstDay) / 7);
      const cells = [];

      // Weekday labels
      const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

      for (let w = 0; w < weeks; w++) {
        for (let d = 0; d < 7; d++) {
          const index = w * 7 + d - firstDay;
          if (index >= 0 && index < dates.length) {
            const date = dates[index];
            const progress = calculateProgress(date);
            const intensity = Math.min(Math.floor(progress / 20), 4);
            const colorsLight = ['#ebedf0', '#c6e48b', '#7bc96f', '#239a3b', '#196127'];
            const colorsDark = ['#444', '#388e3c', '#2e7d32', '#1b5e20', '#103314'];
            const color = theme === 'light' ? colorsLight[intensity] : colorsDark[intensity];
            cells.push(
              <div
                key={`${w}-${d}`}
                style={{
                  width: 16,
                  height: 16,
                  background: color,
                  margin: 2,
                  borderRadius: 2,
                  transition: 'background 0.2s',
                }}
                title={`${new Date(date).toDateString()}: ${progress}%`}
              />
            );
          } else {
            cells.push(<div key={`${w}-${d}`} style={{ width: 16, height: 16, margin: 2 }} />);
          }
        }
      }

      return (
        <div style={{ display: 'flex' }}>
          <div style={{ display: 'grid', gridTemplateRows: 'repeat(7, 1fr)', marginRight: 8 }}>
            {weekdays.map((day, i) => (
              <div key={i} style={{ height: 16, margin: 2, textAlign: 'right', fontSize: 12, color: currentTheme.text }}>{i % 2 === 1 ? day : ''}</div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0 }}>
            {cells}
          </div>
        </div>
      );
    };

    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
        <div>
          <h3>Overall Stats</h3>
          <p>Completion: {overall}%</p>
          <ProgressBar progress={overall} />
          <p>Consistency (≥70% days): {consistency}%</p>
          <ProgressBar progress={consistency} />
        </div>
        <div>
          <h3>Streaks</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: 8, borderBottom: `1px solid ${currentTheme.border}` }}>Habit</th>
                <th style={{ padding: 8, borderBottom: `1px solid ${currentTheme.border}` }}>Current</th>
                <th style={{ padding: 8, borderBottom: `1px solid ${currentTheme.border}` }}>Best</th>
              </tr>
            </thead>
            <tbody>
              {habits.map((h) => {
                const { current, best } = calculateStreaks(h.id);
                return (
                  <tr key={h.id}>
                    <td style={{ padding: 8 }}>{h.icon} {h.name}</td>
                    <td style={{ padding: 8 }}>{current}</td>
                    <td style={{ padding: 8 }}>{best}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div>
          <h3>Top Habits</h3>
          <ul>
            {top.map((h) => (
              <li key={h.id} style={{ marginBottom: 8 }}>
                {h.icon} {h.name}: {h.avg}%
                <ProgressBar progress={h.avg} style={{ marginTop: 4 }} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Weakest Habits</h3>
          <ul>
            {bottom.map((h) => (
              <li key={h.id} style={{ marginBottom: 8 }}>
                {h.icon} {h.name}: {h.avg}%
                <ProgressBar progress={h.avg} style={{ marginTop: 4 }} />
              </li>
            ))}
          </ul>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <h3>Monthly Heatmap for {new Date(selectedYear, selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
          <Heatmap year={selectedYear} month={selectedMonth} />
        </div>
      </div>
    );
  };

  const HabitManager = () => (
    <div style={{ marginBottom: 32, padding: 16, background: currentTheme.cardBg, borderRadius: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h3>Manage Habits</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {habits.map((h) => (
          <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{h.icon} {h.name}</span>
            <button onClick={() => removeHabit(h.id)} style={{ ...buttonStyle, background: '#dc3545' }}>Remove</button>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16 }}>
        <input
          type="text"
          value={newHabitName}
          onChange={(e) => setNewHabitName(e.target.value)}
          placeholder="New habit name"
          style={inputStyle}
        />
        <input
          type="text"
          value={newHabitIcon}
          onChange={(e) => setNewHabitIcon(e.target.value)}
          placeholder="Icon (emoji)"
          style={{ ...inputStyle, width: 100, marginLeft: 8 }}
        />
        <button onClick={addHabit} style={{ ...buttonStyle, marginLeft: 8 }}>Add Habit</button>
      </div>
    </div>
  );

  const buttonStyle = {
    padding: '8px 16px',
    background: currentTheme.accent,
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    transition: 'background 0.2s',
  };

  const inputStyle = {
    padding: 8,
    border: `1px solid ${currentTheme.border}`,
    borderRadius: 4,
    background: currentTheme.bg,
    color: currentTheme.text,
  };

  return (
    <div style={{ background: currentTheme.bg, color: currentTheme.text, minHeight: '100vh', padding: 32, fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 32 }}>Habit Tracker</h1>
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={toggleTheme} style={buttonStyle}>{theme === 'light' ? '🌙 Dark' : '☀️ Light'}</button>
          <button onClick={() => setShowHabitManager(!showHabitManager)} style={buttonStyle}>⚙️ Habits</button>
          <button onClick={exportData} style={buttonStyle}>📤 Export</button>
          <label style={buttonStyle}>
            📥 Import
            <input type="file" accept=".csv" onChange={importData} style={{ display: 'none' }} />
          </label>
        </div>
      </div>
      {showHabitManager && <HabitManager />}
      <div style={{ display: 'flex', gap: 16, marginBottom: 32 }}>
        <button onClick={() => setView('overview')} style={buttonStyle}>Monthly Overview</button>
        <button onClick={() => setView('weekly')} style={buttonStyle}>This Week</button>
        <button onClick={() => setView('monthly')} style={buttonStyle}>Monthly View</button>
        <button onClick={() => setView('analytics')} style={buttonStyle}>Analytics</button>
      </div>
      {view === 'overview' && <MonthlyOverview />}
      {view === 'weekly' && <WeeklyTable />}
      {view === 'monthly' && <MonthlyTable />}
      {view === 'analytics' && <AnalyticsDashboard />}
    </div>
  );
};

export default App;