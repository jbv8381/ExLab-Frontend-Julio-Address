import React, { useState } from 'react'
import { StyleSheet, View, ScrollView, KeyboardAvoidingView, Platform, Pressable, Switch, Keyboard } from 'react-native'
import { Formik } from 'formik'
import * as yup from 'yup'
import InputItem from '../../components/InputItem'
import TextRegular from '../../components/TextRegular'
import TextError from '../../components/TextError'

import * as GlobalStyles from '../../styles/GlobalStyles'
import TextSemibold from '../../components/TextSemibold'
import { addAddress } from '../../api/AddressEndpoints'
import { showMessage } from 'react-native-flash-message'

export default function AddressDetailScreen({ navigation, route }) {
const [backendErrors, setBackendErrors] = useState()
const [initialValues] = useState({ alias: '', street: '', city: '', zipCode: '', province: '', isDefault: false })

const validationSchema = yup.object().shape({
    alias: yup
      .string()
      .max(255, 'Alias too long')
      .required('Alias is required'),
    street: yup
      .string()
      .max(255, 'Street too long')
      .required('Street is required'),
    city: yup
      .string()
      .max(255, 'City too long')
      .required('City is required'),
    zipCode: yup
      .string()
      .max(255, 'Zip code code too long')
      .required('Zip code is required'),
    province: yup
      .string()
      .max(255, 'Province too long')
      .required('Province is required'),
    isDefault: yup
      .boolean()
  })

const create = async (data) => {
    setBackendErrors(null)
    try {
      await addAddress({
        alias: data.alias,
        street: data.street,
        city: data.city,
        zipCode: data.zipCode,
        province: data.province,
        isDefault: data.isDefault
      })
      showMessage({
        message: 'Address succesfully created',
        type: 'success',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
      navigation.goBack()
    } catch (error) {
      setBackendErrors(error?.response?.data?.errors ?? [])
      showMessage({
        message: `There was an error while creating the address. ${error}`,
        type: 'error',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
    }

  }


  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={create}
    >
      {({ handleSubmit, isValid, values, setFieldValue }) => (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <Pressable onPress={Platform.OS === 'ios' ? Keyboard.dismiss : undefined}>
              <View style={{ alignItems: 'center' }}>
                <View style={styles.container}>
                  <View style={{ flexDirection: 'row', marginTop: 30 }}>
                  </View>
                  <InputItem
                    name='alias'
                    label='Alias'
                    textContentType='alias'
                  />
                  <InputItem
                    name='street'
                    label='Street'
                    textContentType='street'
                  />
                  <InputItem
                    name='city'
                    label='City'
                    textContentType='city'
                  />
                  <InputItem
                    name='province'
                    label='Province'
                    textContentType='province'
                  />
                  <InputItem
                    name='zipCode'
                    label='Zip Code'
                    textContentType='zipCode'
                  />
                  {backendErrors &&
                    backendErrors.map((error, index) => <TextError key={index}>{error.param}-{error.msg}</TextError>)
                  }
                  <Switch
                    value={values.isDefault}
                    onValueChange={(value) => setFieldValue('isDefault', value)} 
                    style={{ marginTop: 20 }}
                  />
                  <TextRegular textStyle={{ marginBottom: 20 }}>Set as default</TextRegular>
                  <Pressable disabled={!isValid} onPress={handleSubmit}
                    style={({ pressed }) => [
                      {
                        backgroundColor: pressed
                          ? GlobalStyles.brandSuccessTap
                          : GlobalStyles.brandSuccess
                      },
                      {
                        backgroundColor: !isValid
                          ? GlobalStyles.brandSuccessDisabled
                          : GlobalStyles.brandSuccess
                      },
                      styles.button]}
                  >
                    <TextRegular textStyle={styles.text}>Save</TextRegular>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </KeyboardAvoidingView>
        </ScrollView>
      )}
    </Formik>
  )
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 20,
    marginBottom: 15,
  },
  button: {
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    fontSize: 16,
    color: 'white',
  },
  toggleContainer: {
   flexDirection: 'row',
   alignItems: 'center',
   justifyContent: 'space-between',
   marginTop: 20,
 },
 toggleLabel: {
   fontSize: 16,
 },
})
