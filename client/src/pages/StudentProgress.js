import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { analyticsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { 
  Container, Typography, Box, Grid, Paper, 
  CircularProgress, Card, CardContent, List, 
  ListItem, ListItemText, Divider, Alert 
} from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatDistanceToNow } from 'date-fns';

const StudentProgress = () => {
  const { classroomId } = useParams();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progressData, setProgressData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await analyticsAPI.getMyProgress(classroomId);
        setProgressData(response.data.data);
        setError(null);
      } catch (err) {
        console.error('Failed to load progress data:', err);
        setError(err.response?.data?.message || 'Failed to load your progress data');
      } finally {
        setLoading(false);
      }
    };

    if (classroomId && currentUser) {
      fetchData();
    }
  }, [classroomId, currentUser]);

  if (loading) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Loading your progress data...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Typography variant="body1">
          Unable to load your progress information. Please try again later.
        </Typography>
      </Container>
    );
  }

  if (!progressData) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="info">
          No progress data available yet.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        My Progress
      </Typography>
      
      <Grid container spacing={3}>
        {/* Progress Summary Cards */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Assignment Summary
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Box textAlign="center" p={2}>
                  <Typography variant="h4">
                    {progressData.summary.completionRate}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completion Rate
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box textAlign="center" p={2}>
                  <Typography variant="h4">
                    {progressData.summary.submissionCount}/{progressData.summary.assignmentCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Assignments Completed
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Box textAlign="center" p={2}>
                  <Typography variant="h4">
                    {progressData.summary.averageGrade}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Average Grade
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Progress Chart */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Submission Progress
            </Typography>
            {progressData.progressByDate.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={progressData.progressByDate}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#8884d8" name="Submissions" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <Box display="flex" justifyContent="center" alignItems="center" height="200px">
                <Typography variant="body2" color="text.secondary">
                  No submission data available yet
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            {progressData.recentActivity.length > 0 ? (
              <List>
                {progressData.recentActivity.map((activity, index) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemText 
                        primary={activity.assignmentName}
                        secondary={`${formatDistanceToNow(new Date(activity.submittedAt), { addSuffix: true })} • ${
                          activity.grade !== undefined ? `Grade: ${activity.grade}` : 'Not graded yet'
                        }`}
                      />
                    </ListItem>
                    {index < progressData.recentActivity.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                No recent activity
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Learning Insights */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Learning Insights
              </Typography>
              <List>
                {progressData.insights.map((insight, index) => (
                  <ListItem key={index}>
                    <ListItemText primary={insight} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StudentProgress;