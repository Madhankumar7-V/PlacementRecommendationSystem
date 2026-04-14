async function test() {
    const loginRes = await fetch('http://localhost:3001/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@placement.edu', password: 'admin123' })
    });
    const login = await loginRes.json();

    console.log('Login:', login);

    if (!login.token) return;

    const addSkillRes = await fetch('http://localhost:3001/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${login.token}` },
        body: JSON.stringify({ name: 'TestSkill' })
    });
    const addSkill = await addSkillRes.json();

    console.log('Add Skill:', addSkill);

    const addCompanyRes = await fetch('http://localhost:3001/api/admin/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${login.token}` },
        body: JSON.stringify({ name: 'TestCompany', industry: 'IT', website: 'test.com' })
    });
    const addCompany = await addCompanyRes.json();

    console.log('Add Company:', addCompany);
}

test();
